// Read-only checks for the latest stable release. Run with Node, gh and curl.
import { execFile } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";
import { createHash } from "node:crypto";
import { appendFileSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const run = promisify(execFile);
async function github(path) {
  for (let attempt = 0; ; attempt++) {
    try {
      const { stdout } = await run("gh", ["api", "repos/DEEIX-AI/" + path], { timeout: 30000 });
      return JSON.parse(stdout);
    } catch (error) {
      if (attempt >= 2 || !/EOF|timed out|connection reset|HTTP 50[234]/i.test(error.message)) throw error;
      await delay(1000 * (attempt + 1));
    }
  }
}
const get = async (url, args = ["-L"]) => (await run("curl", [
  "-fsS", "--retry", "3", "--retry-all-errors", "--max-time", "35", "--proto", "=https", ...args, url,
], { encoding: "buffer", maxBuffer: 8 * 1024 * 1024 })).stdout;
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
function report(line) {
  console.log(line);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, line + "\n");
}
async function check(title, fn) {
  try { report("- ✅ " + title + " — " + await fn()); }
  catch (error) {
    process.exitCode = 1;
    report("- ❌ " + title);
    console.error(error.message.slice(0, 250));
  }
}
async function each(items, fn) {
  const queue = items.slice();
  const errors = [];
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (queue.length) {
      try { await fn(queue.shift()); } catch (e) { errors.push(e.message); }
    }
  }));
  if (errors.length) throw Error(errors.join("\n"));
}

const release = await github("plinth/releases/latest");
const tag = release.tag_name;
assert.match(tag, /^v\d+\.\d+\.\d+$/);
assert.ok(!release.draft && !release.prerelease);
const githubOnly = process.argv.includes("--github");
report((githubOnly ? "## GitHub distribution checks for " : "## Production checks for ") + tag);
const files = release.assets.filter(a => !a.name.endsWith(".xml"));
const feeds = release.assets.filter(a => a.name.endsWith(".xml"));
if (githubOnly) {
  report("Not checked from hosted CI: live website and R2. Run node scripts/check-production.mjs from the release workstation.");
  await check("Committed website version", async () => {
    const source = readFileSync("src/lib/releases.ts", "utf8");
    assert.ok(source.includes('const FALLBACK_VERSION = "' + tag.slice(1) + '";'));
    return tag;
  });
  await check("Release manifest", async () => {
    const sums = files.find(a => a.name === "SHA256SUMS");
    const bytes = await get("https://github.com/DEEIX-AI/plinth/releases/download/" + tag + "/SHA256SUMS");
    assert.equal("sha256:" + digest(bytes), sums.digest);
    assert.equal(files.length, 17);
    for (const asset of files.filter(a => a !== sums)) {
      assert.ok(bytes.toString().split("\n").some(line =>
        line.startsWith(asset.digest.slice(7) + " ") && line.trimEnd().endsWith(" " + asset.name)), asset.name);
    }
    return "16 installer digests in SHA256SUMS";
  });
} else {
  await check("Website", async () => {
    for (const path of ["downloads", "zh/downloads"]) {
      const html = (await get("https://plinthwrite.com/" + path)).toString();
      assert.ok(html.includes(tag + "/"), path + " is behind " + tag);
    }
    for (const path of ["docs", "zh/docs"]) {
      for (const host of ["plinthwrite.com", "docs.plinthwrite.com"]) {
        const url = "https://" + host + "/" + path;
        const html = (await get(url, ["-w", "%{http_code}"])).toString();
        assert.ok(html.endsWith("200"), url);
        assert.match(html, /<title>[^<]*Plinth/i);
        assert.ok(html.includes('rel="canonical" href="https://plinthwrite.com/' + path + '"'), url);
      }
    }
    return "English and Chinese downloads and docs";
  });
  await check("R2", async () => {
    assert.equal(files.length, 17);
    await each(files, async asset => {
      const url = "https://dl.plinthwrite.com/" + tag + "/" + encodeURIComponent(asset.name);
      const head = (await get(url, ["-I", "-o", "/dev/null", "-w", "%{http_code} %{header_json}"])).toString();
      assert.equal(head.slice(0, 3), "200", asset.name + " is missing or redirected");
      assert.equal(Number(JSON.parse(head.slice(4))["content-length"]?.[0]), asset.size, asset.name);
      if (asset.name === "SHA256SUMS") assert.equal("sha256:" + digest(await get(url, [])), asset.digest);
    });
    return files.length + " direct responses, sizes and checksum manifest";
  });
}
await check("Update feeds", async () => {
  assert.equal(feeds.length, 12);
  await each(feeds, async asset => {
    const bytes = await get("https://github.com/DEEIX-AI/plinth/releases/latest/download/" + encodeURIComponent(asset.name));
    assert.equal("sha256:" + digest(bytes), asset.digest, asset.name);
    const version = asset.name.startsWith("unified-appcast-") ? tag.slice(1) : "0.1.4";
    assert.ok(bytes.includes("<sparkle:version>" + version + "</sparkle:version>"), asset.name);
  });
  return feeds.length + " release digests and version strings";
});
await check("Language packs", async () => {
  const data = await github("plinth-registry/contents/index.json?ref=main");
  const current = JSON.parse(Buffer.from(data.content, "base64")).extensions.filter(
    item => item.official && item.id.startsWith("plinth.locale-"));
  assert.equal(current.length, 12);
  assert.equal(new Set(current.map(item => item.id)).size, 12);
  await each(current, async item => {
    assert.equal(item.minPlinth, tag.slice(1), item.id);
    assert.equal(item.repository, "DEEIX-AI/plinth-extensions");
    const url = "https://github.com/DEEIX-AI/plinth-extensions/releases/download/" +
      encodeURIComponent(item.tag) + "/" + encodeURIComponent(item.asset);
    assert.equal(digest(await get(url)), item.sha256, item.id);
  });
  return current.length + " ZIP digests matched the registry";
});
