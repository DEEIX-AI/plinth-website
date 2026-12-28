// Read-only checks for the latest stable release. Run with Node, gh and curl.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";
import assert from "node:assert/strict";

const run = promisify(execFile);
const github = async path => JSON.parse((await run("gh", ["api", "repos/DEEIX-AI/" + path])).stdout);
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
report("## Production checks for " + tag);
const files = release.assets.filter(a => !a.name.endsWith(".xml"));
const feeds = release.assets.filter(a => a.name.endsWith(".xml"));
await check("Website", async () => {
  for (const path of ["downloads", "zh/downloads"]) {
    const html = (await get("https://plinthwrite.com/" + path)).toString();
    assert.ok(html.includes(tag + "/"), path + " is behind " + tag);
  }
  for (const path of ["docs", "zh/docs"]) {
    const html = (await get("https://docs.plinthwrite.com/" + path)).toString();
    assert.match(html, /<title>[^<]*Plinth/i);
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
await check("Update feeds", async () => {
  assert.equal(feeds.length, 12);
  await each(feeds, async asset => {
    const bytes = await get("https://github.com/DEEIX-AI/plinth/releases/latest/download/" + encodeURIComponent(asset.name));
    assert.equal("sha256:" + digest(bytes), asset.digest, asset.name);
    const version = asset.name.startsWith("unified-appcast-") ? tag.slice(1) : "0.0.11";
    assert.ok(bytes.includes("<sparkle:version>" + version + "</sparkle:version>"), asset.name);
  });
  return feeds.length + " release digests and version strings";
});
await check("Language packs", async () => {
  const catalog = async repo => {
    const data = await github(repo + "/contents/index.json?ref=main");
    return JSON.parse(Buffer.from(data.content, "base64")).extensions.filter(
      item => item.official && item.id.startsWith("plinth.locale-"));
  };
  const legacy = await catalog("plinth-extensions");
  const current = await catalog("plinth-registry");
  assert.equal(new Set(legacy.map(item => item.id)).size, 12);
  await each(legacy, async item => {
    assert.equal(item.minPlinth, tag.slice(1), item.id);
    assert.equal(current.find(i => i.id === item.id)?.sha256, item.sha256, item.id);
    const url = "https://github.com/DEEIX-AI/plinth-extensions/releases/download/" +
      encodeURIComponent(item.tag) + "/" + encodeURIComponent(item.asset);
    assert.equal(digest(await get(url)), item.sha256, item.id);
  });
  return legacy.length + " ZIP digests matched both catalogs";
});
