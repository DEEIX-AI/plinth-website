// Run with Node 22.18 from the site root.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import {
  alternates,
  languages,
  locales,
  localizedPath,
  languageForSlug,
  preferredLanguage,
  sections,
  sourceLocale,
} from "../src/lib/languages.ts";


test("the first supported preference wins, including Chinese script and region variants", () => {
  for (const [list, expected] of [
    [["zh-TW"], "zh-TW"],
    [["zh-HK"], "zh-TW"],
    [["zh-MO"], "zh-TW"],
    [["zh-Hant-CN"], "zh-TW"],
    [["zh-Hans-HK"], "zh-CN"],
    [["zh_SG"], "zh-CN"],
    [["zh"], "zh-CN"],
    [["pt-PT"], "pt-BR"],
    [["bad tag", "ar", "fr-CA", "en"], "fr"],
    [["en-GB", "ja"], "en"],
    [["ru", "ar"], undefined],
    [[], undefined],
  ]) {
    assert.equal(preferredLanguage(list), expected);
  }
  for (const locale of locales) assert.equal(preferredLanguage([locale]), locale);
});

function structure(value) {
  if (typeof value === "string") {
    assert.ok(value.trim(), "empty translation");
    return "text";
  }
  if (Array.isArray(value)) return value.map(structure);
  return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, structure(v)]));
}
const dictionary = (locale) =>
  JSON.parse(
    readFileSync(new URL("../src/lib/messages/" + locale + ".json", import.meta.url), "utf8"),
  );
test("all dictionaries match the English keys and list lengths", () => {
  const expected = structure(dictionary("en"));
  for (const locale of locales) {
    assert.deepEqual(structure(dictionary(locale)), expected, locale);
    assert.ok(existsSync("public/flags/" + languages[locale].flag + ".svg"), locale);
    assert.equal(languageForSlug(languages[locale].slug), locale);
  }
});

test("each section has one URL per language and an English default", () => {
  for (const section of ["/", ...sections.map((s) => "/" + s)]) {
    const urls = alternates(section);
    assert.equal(urls["x-default"], section);
    assert.equal(new Set(Object.values(urls)).size, locales.length);
    for (const locale of locales) assert.equal(urls[locale], localizedPath(locale, section));
  }
});

test("all theme-builder dictionaries match the English keys", () => {
  const tbDict = (locale) =>
    JSON.parse(
      readFileSync(
        new URL(
          "../src/components/theme-builder/i18n/locales/" + locale + ".json",
          import.meta.url,
        ),
        "utf8",
      ),
    );
  const expected = structure(tbDict("en"));
  for (const locale of locales) {
    assert.deepEqual(structure(tbDict(locale)), expected, `theme-builder/${locale}.json`);
  }
});
