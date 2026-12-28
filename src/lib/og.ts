import { sourceLocale, type SiteLocale, type SitePage } from "./languages";
import type { Locale } from "./content";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export function homeOgImage(locale: SiteLocale): string {
  return sourceLocale(locale) === "zh-CN" ? "/og-zh.png" : "/og-en.png";
}

export function sectionOgImage(
  locale: SiteLocale,
  section: SitePage | "theme-builder",
): string {
  if (section === "home") return homeOgImage(locale);
  const lang = sourceLocale(locale) === "zh-CN" ? "zh" : "en";
  return `/og/${section}-${lang}.png`;
}

export function docOgImage(locale: Locale, slug: readonly string[]): string {
  const lang = locale === "zh-CN" ? "zh" : "en";
  return slug.length === 0
    ? `/og/docs/${lang}/index.png`
    : `/og/docs/${lang}/${slug.join("/")}.png`;
}
