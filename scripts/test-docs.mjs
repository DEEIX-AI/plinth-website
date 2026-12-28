import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import test from "node:test";
import { getAllDocEntries, getDocBySlug, resolveRelativeDocHref } from "../src/lib/docs/manifest.ts";

const entries = getAllDocEntries("stable");
const assetsDir = "public/docs/assets";

test("all documentation slugs are unique and index shortcuts resolve", () => {
  const slugs = entries.map(({ slug }) => slug.join("/"));
  assert.equal(new Set(slugs).size, entries.length);
  for (const slug of [
    "getting-started/quick-start",
    "getting-started/migrating",
    "workspace/data-and-backups",
    "workspace/export-and-sync",
    "workspace/autosave-and-conflicts",
    "writing/markdown",
  ]) {
    assert.ok(getDocBySlug(slug.split("/")), `Missing DocsIndex shortcut slug: ${slug}`);
  }
});

test("zh-CN documentation pages exist, have H1 titles, clean text, and valid links/assets", () => {
  const missing = [];
  const broken = [];
  for (const { sourcePath } of entries) {
    const filePath = join("content/docs/zh", sourcePath);
    if (!existsSync(filePath)) {
      missing.push(filePath);
      continue;
    }
    const raw = readFileSync(filePath, "utf8");
    assert.ok(raw.trim().length > 0, `Empty doc file: ${filePath}`);
    assert.match(raw, /^#\s+.+/m, `Missing H1 heading: ${filePath}`);
    assert.doesNotMatch(
      raw,
      /AGENT_INSTALL\.md|plinth-cli\b|npx skills add|功能细节\/|开发与验收|待验收 ·/,
      filePath,
    );

    const prose = raw.replace(/^```[^]*?^```/gm, "").replace(/`[^`\n]*`/g, "");
    for (const [, href] of prose.matchAll(/\]\(([^)\n]+)\)/g)) {
      if (/^(?:[a-z]+:|#|\/)/i.test(href)) continue;
      if (/\.md(#|$)/.test(href) && !resolveRelativeDocHref(sourcePath, href, "zh-CN")) {
        broken.push(`${filePath} -> ${href}`);
      }
      if (/^(?:\.\.?\/)+assets\//.test(href) && !existsSync(join(assetsDir, decodeURIComponent(basename(href))))) {
        broken.push(`${filePath} -> ${href}`);
      }
    }
  }
  assert.deepEqual(missing, []);
  assert.deepEqual(broken, []);
});

test("en documentation pages exist, have H1 titles, clean text, and valid links/assets", () => {
  const missing = [];
  const broken = [];
  for (const { sourcePath } of entries) {
    const filePath = join("content/docs/en", sourcePath);
    if (!existsSync(filePath)) {
      missing.push(filePath);
      continue;
    }
    const raw = readFileSync(filePath, "utf8");
    assert.ok(raw.trim().length > 0, `Empty doc file: ${filePath}`);
    assert.match(raw, /^#\s+.+/m, `Missing H1 heading: ${filePath}`);
    assert.doesNotMatch(
      raw,
      /AGENT_INSTALL\.md|plinth-cli\b|npx skills add|功能细节\/|开发与验收|待验收 ·/,
      filePath,
    );

    const prose = raw.replace(/^```[^]*?^```/gm, "").replace(/`[^`\n]*`/g, "");
    for (const [, href] of prose.matchAll(/\]\(([^)\n]+)\)/g)) {
      if (/^(?:[a-z]+:|#|\/)/i.test(href)) continue;
      if (/\.md(#|$)/.test(href) && !resolveRelativeDocHref(sourcePath, href, "en")) {
        broken.push(`${filePath} -> ${href}`);
      }
      if (/^(?:\.\.?\/)+assets\//.test(href) && !existsSync(join(assetsDir, decodeURIComponent(basename(href))))) {
        broken.push(`${filePath} -> ${href}`);
      }
    }
  }
  assert.deepEqual(missing, []);
  assert.deepEqual(broken, []);
});
