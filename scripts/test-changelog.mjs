// Run with node --experimental-strip-types --test scripts/test-changelog.mjs
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { parseChangelogMarkdown, getChangelog, getLatestBetaRelease, getLatestRelease } from "../src/lib/releases.ts";

const entry = "## 2.3.4 · 2026-12-20\n\n### ✨ Feature\n\n- From the archive.\n";

for (const [locale, filename, legacy] of [
  ["en", "docs/changelog/en.md", "CHANGELOG.md"],
  ["zh-CN", "docs/changelog/zh-CN.md", "CHANGELOG.zh-CN.md"],
]) {
  test(`${locale} uses the synced archive when GitHub is unavailable`, async (t) => {
    const root = mkdtempSync(join(tmpdir(), "site-sync-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    mkdirSync(join(root, "content"));
    writeFileSync(join(root, "content", `changelog.${locale}.md`), entry);
    t.mock.method(process, "cwd", () => root);
    t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 503 }));
    assert.equal((await getChangelog(locale, "2.3.4"))[0].version, "2.3.4");
  });

  for (const source of [filename, legacy]) {
    test(`${locale} reads ${source} from the signed release branch`, async (t) => {
      const paths = [];
      t.mock.method(globalThis, "fetch", async (url) => {
        if (new URL(url).hostname === "api.github.com") return Response.json([]);
        const path = new URL(url).pathname.split("/main/")[1];
        paths.push(path);
        return path === source ? new Response(entry) : new Response(null, { status: 404 });
      });
      assert.equal((await getChangelog(locale))[0].version, "2.3.4");
      assert.deepEqual(paths, source === legacy ? [filename, legacy] : [filename]);
    });

    test(`${locale} reads ${source} from a sibling checkout offline`, async (t) => {
      const root = mkdtempSync(join(tmpdir(), "site-notes-"));
      t.after(() => rmSync(root, { recursive: true, force: true }));
      mkdirSync(join(root, "plinth", "docs", "changelog"), { recursive: true });
      writeFileSync(join(root, "plinth", source), entry);
      t.mock.method(process, "cwd", () => join(root, "plinth-site"));
      t.mock.method(globalThis, "fetch", async () => { throw new Error("offline"); });
      assert.equal((await getChangelog(locale))[0].version, "2.3.4");
    });
  }
}

test("Stable, Beta and GitHub-only releases stay separate in both sources", async (t) => {
  const versions = ["2.3.4", "2.3.4-beta.1", "0.1.0-rc.1", "0.1.0-beta.7", "0.0.8"];
  const archive = versions.map((version) => entry.replace("2.3.4", version)).join("\n");
  const releases = ["0.1.0-rc.1", "0.1.0-beta.7"].map((version) => ({
    tag_name: `v${version}`, prerelease: true, published_at: "2026-12-19", body: "- Release notes",
  }));
  t.mock.method(globalThis, "fetch", async (url) =>
    new URL(url).hostname === "api.github.com" ? Response.json(releases) : new Response(archive));
  assert.deepEqual((await getChangelog("en")).map((x) => x.version), ["2.3.4", "0.0.8"]);
  assert.deepEqual((await getChangelog("en", "0.0.7")), []);
  assert.deepEqual((await getChangelog("en", "2.3.4-beta.1", { includePrerelease: true }))
    .map((x) => x.version), ["2.3.4-beta.1", "0.1.0-beta.7", "0.0.8"]);
  assert.equal((await getLatestBetaRelease("0.0.8"))?.version, "0.1.0-beta.7");
  assert.equal(await getLatestBetaRelease("0.1.0"), null);
});

test("invalid archive headings do not shadow the previous path", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    if (new URL(url).hostname === "api.github.com") return Response.json([]);
    return new Response(url.endsWith("CHANGELOG.md") ? entry : entry.replace("2.3.4", "Unreleased"));
  });
  assert.equal((await getChangelog("en"))[0].version, "2.3.4");
});

test("neither API nor redirects can downgrade or switch the Stable download", async (t) => {
  let payload;
  let redirect;
  t.mock.method(globalThis, "fetch", async (_, options) => {
    if (options.method === "HEAD" && redirect) {
      return new Response(null, { status: 302, headers: { location: `https://github.com/DEEIX-AI/plinth/releases/tag/${redirect}` } });
    }
    return payload ? Response.json(payload) : new Response(null, { status: 503 });
  });
  const fallback = await getLatestRelease();
  for (const tag_name of ["v0.0.0", "v9.0.0-rc.1", "v0.1.0-rc.1", "v9.0.0-beta.1", "vgarbage"]) {
    payload = { tag_name };
    redirect = tag_name;
    assert.deepEqual(await getLatestRelease(), fallback);
    payload = null;
    assert.deepEqual(await getLatestRelease(), fallback);
  }
  redirect = null;
  for (const flags of [{ draft: true }, { prerelease: true }]) {
    payload = { tag_name: "v9.0.0", ...flags };
    assert.deepEqual(await getLatestRelease(), fallback);
  }
  payload = { tag_name: "v9.0.0" };
  assert.equal((await getLatestRelease()).version, "9.0.0");
  payload = null;
  redirect = "v9.0.0";
  assert.equal((await getLatestRelease()).version, "9.0.0");
});

test("both archives retain published stable releases during API outages", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) =>
    new URL(url).hostname === "api.github.com" ? new Response(null, { status: 403 }) : new Response(entry));
  for (const locale of ["en", "zh-CN"]) {
    const changes = await getChangelog(locale, "0.1.0");
    for (const version of ["0.0.11", "0.0.10", "0.0.9"]) {
      assert.ok(changes.find((item) => item.version === version)?.bullets.length, locale + " " + version);
    }
    assert.ok(changes.every((item) => !item.version.includes("-")));
  }
});

test("release notes retain notices, subheadings and prose after lists", () => {
  const [note] = parseChangelogMarkdown(`## 1.0.0 · 2026-01-01
Overview

**Upgrade** first.
### Fixes
#### Editing
- First
More context
- Second`);
  assert.equal(note.summary, "Overview");
  assert.deepEqual(note.paragraphs, ["**Upgrade** first."]);
  assert.equal(note.sections[1].subheading, true);
  assert.equal(note.sections[1].heading, "Editing");
  assert.deepEqual(note.sections[2].paragraphs, ["More context"]);
  assert.deepEqual(note.bullets, ["First", "Second"]);
});

test("edited notes preserve release item counts and keep notices separate", () => {
  for (const locale of ["en", "zh-CN"]) {
    const read = name => parseChangelogMarkdown(readFileSync(new URL(`../content/${name}.${locale}.md`, import.meta.url), "utf8"));
    const archive = read("changelog");
    const notes = read("notes");
    for (const note of notes) {
      const source = archive.find(entry => entry.version === note.version);
      assert.equal(note.bullets.length, source?.bullets.length, note.version);
      assert.equal(note.bullets.length, note.sections.flatMap(section => section.bullets).length);
    }
    assert.match(notes.find(note => note.version === "0.1.7").paragraphs[0], /V2/);
  }
});
