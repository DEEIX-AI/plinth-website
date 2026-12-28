import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import catalog from "../src/lib/font-catalog.json" with { type: "json" };
import sources from "../src/lib/theme-builder-font-sources.json" with { type: "json" };

test("font cards and download sources share one ordered catalogue", () => {
  assert.ok(catalog.length > 0);
  assert.deepEqual(catalog.map((entry) => entry.id), Object.keys(sources));
  for (const [index, entry] of catalog.entries()) {
    const { id } = entry;
    assert.equal(entry.index, index, id);
    assert.ok(entry.family && entry.label && entry.bytes > 0, id);
    const source = sources[id];
    assert.match(source.sha256, /^[a-f0-9]{64}$/, id);
    if (source.kind === "archive") {
      assert.match(source.archiveUrl, /^https:\/\/github\.com\/.+\.(zip|7z)$/i, id);
      assert.match(source.member, /\.(ttf|otf|ttc)$/i, id);
    } else {
      assert.equal(source.kind, "direct", id);
      assert.match(source.primaryUrl, /^https:\/\/.+\.(ttf|otf|ttc)$/i, id);
      if (source.fallbackUrl) {
        const [owner, repo, rev, ...path] = new URL(source.primaryUrl).pathname.slice(1).split("/");
        assert.equal(source.fallbackUrl, `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${rev}/${path.join("/")}`, id);
      }
    }
  }
});

test("every catalogue row has a matching non-empty specimen", async () => {
  const image = await loadImage(readFileSync("public/fonts/specimens-mask.png"));
  assert.equal(image.width, 80);
  assert.equal(image.height, catalog.length * 48);
  const ctx = createCanvas(image.width, image.height).getContext("2d");
  ctx.drawImage(image, 0, 0);
  for (const { id, index } of catalog) {
    const pixels = ctx.getImageData(0, index * 48, 80, 48).data;
    assert.ok(pixels.some((value, i) => i % 4 === 3 && value > 0), id);
    assert.ok(pixels.some((value, i) => i % 4 === 3 && value === 0), id);
  }
});

test("theme builder presets and locale fallback fonts still exist", () => {
  const code = readFileSync("src/components/theme-builder/fonts.ts", "utf8");
  const families = new Set(catalog.map(({ family }) => family));
  const presets = [...code.matchAll(/^    (?:ui|body|bodyCjk|heading|headingCjk|mono): "([^"]+)"/gm)];
  assert.ok(presets.length);
  for (const [, family] of presets) assert.ok(families.has(family), family);
  const fallbacks = code.split("const LOCALE_FALLBACK_FONT_ID")[1].split("};")[0];
  const ids = [...fallbacks.matchAll(/: "([^"]+)"/g)];
  assert.ok(ids.length);
  for (const [, id] of ids) assert.equal(sources[id]?.kind, "direct", id);
});
