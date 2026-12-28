import { type docLocales, localizedPath, sourceLocale, type SiteLocale } from "./languages";
export type { SiteLocale, SitePage } from "./languages";
export type Locale = (typeof docLocales)[number];

export const REPO_URL = "https://github.com/DEEIX-AI/plinth";
export const RELEASES_URL = "https://github.com/DEEIX-AI/plinth/releases";
export const LATEST_RELEASE_URL = "https://github.com/DEEIX-AI/plinth/releases/latest";
export const ISSUES_URL = "https://github.com/DEEIX-AI/plinth/issues";
export const LICENSE_URL = "https://github.com/DEEIX-AI/plinth/blob/dev/LICENSE";
export const EXTENSIONS_REPO_URL = "https://github.com/DEEIX-AI/plinth-extensions";
export const EXTENSIONS_QUICKSTART_URLS: Record<Locale, string> = {
  "zh-CN": "https://github.com/DEEIX-AI/plinth-extensions/blob/main/docs/zh-CN/quickstart.md",
  en: "https://github.com/DEEIX-AI/plinth-extensions/blob/main/docs/quickstart.md",
};
export const EXTENSIONS_CATALOG_URLS: Record<Locale, string> = {
  "zh-CN": "https://github.com/DEEIX-AI/plinth-extensions/blob/main/docs/zh-CN/catalog.md",
  en: "https://github.com/DEEIX-AI/plinth-extensions/blob/main/docs/catalog.md",
};
export const X_URL = "https://x.com/Loosand12345";
export const X_HANDLE = "@Loosand12345";
export const DISCORD_URL = "https://plinthwrite.com/discord";
export const CONTACT_EMAIL = "contact@plinthwrite.com";
export const CONTACT_URL = `mailto:${CONTACT_EMAIL}`;
export const WINC_URLS: Record<Locale, string> = {
  "zh-CN": "https://winc.si/zh-cn/",
  en: "https://winc.si/",
};
export const CPUI_URL = "https://cpui.io/";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://plinthwrite.com").replace(/\/$/, "");
export const DOCS_URL = (process.env.NEXT_PUBLIC_DOCS_URL || "https://docs.plinthwrite.com").replace(/\/$/, "");
const USE_SUBDOMAINS = process.env.NODE_ENV === "production";

export function mainSiteHref(path: string): string {
  return USE_SUBDOMAINS ? `${SITE_URL}${path}` : path;
}

export function docsSiteHref(path: string): string {
  return USE_SUBDOMAINS ? `${DOCS_URL}${path}` : path;
}

export function sitePaths(locale: SiteLocale) {
  return {
    home: localizedPath(locale, "/"),
    downloads: localizedPath(locale, "/downloads"),
    extensions: localizedPath(locale, "/extensions"),
    themeBuilder: "/theme-builder?lang=" + locale,
    privacy: localizedPath(locale, "/privacy"),
    docs: sourceLocale(locale) === "zh-CN" ? "/zh/docs" : "/docs",
  };
}
