// A site locale is independent of the two languages available in the recorded app.
export const languages = {
  en: { slug: "", name: "English", english: "", flag: "us", og: "en_US" },
  sv: { slug: "sv", name: "Svenska", english: "Swedish", flag: "se", og: "sv_SE" },
  pl: { slug: "pl", name: "Polski", english: "Polish", flag: "pl", og: "pl_PL" },
  "pt-BR": {
    slug: "pt-br",
    name: "Português",
    english: "Brazilian Portuguese",
    flag: "br",
    og: "pt_BR",
  },
  ja: { slug: "ja", name: "日本語", english: "Japanese", flag: "jp", og: "ja_JP" },
  ko: { slug: "ko", name: "한국어", english: "Korean", flag: "kr", og: "ko_KR" },
  hi: { slug: "hi", name: "हिन्दी", english: "Hindi", flag: "in", og: "hi_IN" },
  es: { slug: "es", name: "Español", english: "Spanish", flag: "es", og: "es_ES" },
  fr: { slug: "fr", name: "Français", english: "French", flag: "fr", og: "fr_FR" },
  de: { slug: "de", name: "Deutsch", english: "German", flag: "de", og: "de_DE" },
  it: { slug: "it", name: "Italiano", english: "Italian", flag: "it", og: "it_IT" },
  "zh-CN": { slug: "zh", name: "简体中文", english: "Simplified Chinese", flag: "cn", og: "zh_CN" },
  "zh-TW": {
    slug: "zh-tw",
    name: "繁體中文",
    english: "Traditional Chinese",
    flag: "tw",
    og: "zh_TW",
  },
  nl: { slug: "nl", name: "Nederlands", english: "Dutch", flag: "nl", og: "nl_NL" },
} as const;
export type SiteLocale = keyof typeof languages;
export const locales = Object.keys(languages) as SiteLocale[];
export const docLocales = ["en", "zh-CN"] as const;
export function sourceLocale(locale: SiteLocale) {
  return locale === "zh-CN" || locale === "zh-TW" ? "zh-CN" : "en";
}
export function languageForSlug(slug: string) {
  return locales.find((id) => languages[id].slug === slug);
}
export function preferredLanguage(preferences: readonly string[]): SiteLocale | undefined {
  for (const tag of preferences) {
    try {
      const { language, script, region } = new Intl.Locale(tag.replaceAll("_", "-"));
      if (language === "zh") {
        if (script === "Hans") return "zh-CN";
        return script === "Hant" || ["TW", "HK", "MO"].includes(region ?? "") ? "zh-TW" : "zh-CN";
      }
      if (language === "pt") return "pt-BR";
      const match = locales.find((id) => id === language);
      if (match) return match;
    } catch {
      /* Ignore malformed entries and try the next preference. */
    }
  }
}
export const sections = ["extensions", "themes", "downloads", "privacy"] as const;
export const pages = ["home", ...sections] as const;
export type SitePage = (typeof pages)[number];
export function localizedPath(locale: SiteLocale, path: string) {
  const slug = languages[locale].slug;
  return slug ? "/" + slug + (path === "/" ? "" : path) : path;
}
export function alternates(
  path: string,
  origin = "",
  available: readonly SiteLocale[] = locales,
): Record<string, string> {
  return Object.fromEntries([
    ...available.map((id) => [id, origin + localizedPath(id, path)] as const),
    ["x-default", origin + path] as const,
  ]);
}
