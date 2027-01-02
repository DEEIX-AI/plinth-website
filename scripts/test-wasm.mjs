import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test, { before } from "node:test";
import { openJournal } from "../src/lib/journal.ts";
import { examples } from "../src/lib/features.ts";
import { initSync, PlinthWasm, register_font } from "../public/wasm/plinth_web.js";

before(() => {
  const component = readFileSync("src/components/HeroPlinthWasm.tsx", "utf8");
  const fonts = [...component.matchAll(/\[\s*"([\w-]+)",\s*"\/wasm\/fonts\/([^"]+\.ttf)"\s*\]/g)];
  const roles = new Set(fonts.map(([, role]) => role));
  for (const role of ["ui", "mono", "cjk"]) assert.ok(roles.has(role), role);
  initSync({ module: readFileSync("public/wasm/plinth_web_bg.wasm") });
  for (const [, role, name] of fonts) {
    const family = name.split("-")[0];
    assert.ok(readFileSync(`public/wasm/fonts/${family}-LICENSE.txt`, "utf8").trim());
    register_font(role, readFileSync(`public/wasm/fonts/${name}`));
  }
});

test("the shipped editor renders both workspaces with the site's fonts", () => {
  for (const locale of ["en", "zh-CN"]) {
    const editor = new PlinthWasm(900, 620, 1, false, locale);
    try {
      const pixels = editor.paint_rgba();
      assert.equal(pixels.length, 900 * 620 * 4);
      const colors = new Uint32Array(pixels.buffer, pixels.byteOffset, pixels.length / 4);
      assert.ok(colors.some((value) => value !== colors[0]), `Blank frame for ${locale}`);
    } finally {
      editor.free();
    }
  }
});

function copyNote(editor) {
  for (const key of ["a", "c"]) {
    editor.key_down(key, "Key" + key.toUpperCase(), "", false, true, false, false, false);
  }
  return editor.take_clipboard() ?? "";
}

// A stock release build accepts extra JS arguments but ignores the selected example.
for (const locale of ["en", "zh-CN"]) {
  test(`the shipped editor opens all ten ${locale} examples and can find 0142`, () => {
    const texts = new Set();
    for (const id of ["journal", ...examples]) {
      const editor = new PlinthWasm(900, 620, 1, false, locale, id);
      try {
        if (id === "journal") openJournal(editor, locale === "zh-CN");
        editor.paint_rgba();
        const note = copyNote(editor);
        assert.ok(note.length > 100 && !texts.has(note), id);
        texts.add(note);
        if (id === "journal") assert.match(note, locale === "en" ? /alpine journal/ : /山间手记/);
        if (id === "scroll") assert.ok(note.includes("INC-042") && note.includes("P02"));
        if (id === "library") {
          editor.key_down("p", "KeyP", "", false, true, false, false, false);
          editor.ime_commit("0142");
          editor.key_down("Enter", "Enter", "", false, false, false, false, false);
          assert.match(copyNote(editor), locale === "en" ? /0142.*Tables.*Find/ : /0142.*表格.*查找/);
        }
      } finally {
        editor.free();
      }
    }
  });
}

test("the default theme keeps both appearances across edits and TOML import", async () => {
  const builder = await import("../public/wasm/theme-builder/plinth_web.js");
  builder.initSync({ module: readFileSync("public/wasm/theme-builder/plinth_web_bg.wasm") });
  const component = readFileSync("src/components/theme-builder/WasmPreviewCanvas.tsx", "utf8");
  for (const [, role, name] of component.matchAll(/\[\s*"([\w-]+)",\s*"\/wasm\/fonts\/([^"]+\.ttf)"\s*\]/g)) {
    builder.register_font(role, readFileSync(`public/wasm/fonts/${name}`));
  }
  const editor = new builder.PlinthWasm(720, 500, 1, false, "en");
  try {
    const initial = JSON.parse(editor.load_builtin_theme("plinth.default", false));
    assert.match(initial.toml, /^schema_version = 2$/m);
    assert.equal(initial.is_adaptive, true);
    assert.ok(!initial.meta.id.startsWith("plinth."));
    const patch = (state, changes) =>
      JSON.parse(editor.apply_theme_patch(state.toml, state.dark, JSON.stringify(changes)));
    const light = patch(initial, { palette: { accent: "#8B320F" } });
    const dark = patch(light, { select_variant: true });
    assert.equal(dark.dark, true);
    assert.notEqual(dark.palette.accent, light.palette.accent);
    const imported = JSON.parse(editor.apply_theme_toml(dark.toml, false));
    assert.equal(imported.palette.accent.toUpperCase(), "#8B320F");
    assert.equal(imported.is_adaptive, true);
  } finally {
    editor.free();
  }
});

test("desktop links carry an editable theme in a bounded raw DEFLATE fragment", async () => {
  const { deflateRawSync } = await import("node:zlib");
  const { decodeShareHash, encodeShareHash } = await import("../src/components/theme-builder/share.ts");
  const fragment = (t, d) =>
    "#from=plinth&t=z." + deflateRawSync(JSON.stringify({ d, t })).toString("base64url");
  const toml = 'name = "墨色 & Ink"\n[dark.palette]\naccent = "#8B320F"';
  for (const dark of [false, true]) {
    const hash = fragment(toml, Number(dark));
    assert.deepEqual(await decodeShareHash(hash), { toml, dark });
    assert.deepEqual(await decodeShareHash(await encodeShareHash(toml, dark)), { toml, dark });
    assert.equal(await decodeShareHash(hash.slice(0, -10)), null);
  }
  const oversized = "字".repeat(350_000);
  assert.equal(await decodeShareHash(fragment(oversized, 1)), null);
  assert.equal(await encodeShareHash(oversized, true), null);
});
