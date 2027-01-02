import { type docLocales, localizedPath, sourceLocale, type SiteLocale } from "./languages";
export type { SiteLocale, SitePage } from "./languages";
export type Locale = (typeof docLocales)[number];

export const REPO_URL = "https://github.com/DEEIX-AI/plinth";
export const RELEASES_URL = "https://github.com/DEEIX-AI/plinth/releases";
export const LATEST_RELEASE_URL = "https://github.com/DEEIX-AI/plinth/releases/latest";
export const ISSUES_URL = "https://github.com/DEEIX-AI/plinth/issues";
export const LICENSE_URL = "https://github.com/DEEIX-AI/plinth/blob/dev/LICENSE";
export const EXTENSIONS_QUICKSTART_URLS: Record<Locale, string> = {
  "zh-CN": "https://github.com/DEEIX-AI/plinth-registry/blob/main/docs/zh-CN/quickstart.md",
  en: "https://github.com/DEEIX-AI/plinth-registry/blob/main/docs/quickstart.md",
};
export const EXTENSIONS_SUBMISSION_URLS: Record<Locale, string> = {
  "zh-CN": "https://github.com/DEEIX-AI/plinth-registry/blob/main/CONTRIBUTING.md#社区投稿",
  en: "https://github.com/DEEIX-AI/plinth-registry/blob/main/CONTRIBUTING.md",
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
// Both hosts serve the same export. Links on the compatibility host lead to the main site.
export function mainSiteHref(path: string): string {
  return process.env.NODE_ENV === "production" ? SITE_URL + path : path;
}

export function sitePaths(locale: SiteLocale) {
  return {
    home: localizedPath(locale, "/"),
    releases: localizedPath(locale, "/downloads#releases"),
    downloads: localizedPath(locale, "/downloads"),
    themes: localizedPath(locale, "/themes"),
    extensions: localizedPath(locale, "/extensions"),
    themeBuilder: "/theme-builder?lang=" + locale,
    privacy: localizedPath(locale, "/privacy"),
    docs: sourceLocale(locale) === "zh-CN" ? "/zh/docs" : "/docs",
  };
}
