import { locales, preferredLanguage } from "@/lib/languages";
import type { BuilderLocale } from "../types";
import de from "./locales/de.json";
import en from "./locales/en.json";
import es from "./locales/es.json";
import fr from "./locales/fr.json";
import hi from "./locales/hi.json";
import it from "./locales/it.json";
import ja from "./locales/ja.json";
import ko from "./locales/ko.json";
import nl from "./locales/nl.json";
import pl from "./locales/pl.json";
import ptBR from "./locales/pt-BR.json";
import sv from "./locales/sv.json";
import zhCN from "./locales/zh-CN.json";
import zhTW from "./locales/zh-TW.json";

export type ThemeBuilderMessages = typeof en;

export const BUILDER_LOCALES: readonly BuilderLocale[] = [
  "en",
  "zh-CN",
  "zh-TW",
  "ja",
  "ko",
  "de",
  "es",
  "fr",
  "it",
  "nl",
  "pl",
  "pt-BR",
  "sv",
  "hi",
];

export const SPECIMEN_LOCALES: ReadonlySet<BuilderLocale> = new Set<BuilderLocale>(
  BUILDER_LOCALES,
);

const DICTIONARIES: Record<BuilderLocale, ThemeBuilderMessages> = {
  en,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  ja,
  ko,
  de,
  es,
  fr,
  it,
  nl,
  pl,
  "pt-BR": ptBR,
  sv,
  hi,
};

export function getBuilderMessages(locale: BuilderLocale): ThemeBuilderMessages {
  return DICTIONARIES[locale] ?? en;
}

export function formatMsg(
  template: string,
  vars?: Record<string, string | number>,
): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`,
  );
}

export function resolveBuilderLocale(raw: string | null | undefined): BuilderLocale {
  if (raw) {
    if ((locales as readonly string[]).includes(raw)) {
      return raw as BuilderLocale;
    }
    const lower = raw.toLowerCase();
    const match = locales.find((id) => id.toLowerCase() === lower);
    if (match) return match;
    const pref = preferredLanguage([raw]);
    if (pref) return pref;
  }
  if (typeof navigator !== "undefined") {
    const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
    const detected = preferredLanguage(prefs);
    if (detected) return detected;
  }
  return "en";
}
