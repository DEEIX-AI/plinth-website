// Shared by the landing script, installer links and both edge Workers.
// Only data from this module is serialized into the inline browser script.
export interface SiteAttribution {
  source: string;
  medium: string;
  campaign: string;
}

export const ATTRIBUTION_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref",
] as const;

export const SOURCE_ALIASES: Record<string, string> = {
  xhs: "xiaohongshu",
  gh: "github",
  bili: "bilibili",
  wx: "wechat",
  weixin: "wechat",
  twitter: "x",
  ph: "producthunt",
  hackernews: "hn",
};

export const SOURCE_RE = /^(?!\d{1,3}(?:\.\d{1,3}){3}$)[a-z0-9][a-z0-9._-]{0,47}$/;
export const MEDIUM_RE = /^[a-z0-9_-]{1,32}$/;
export const CAMPAIGN_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;

export const BOT_UA_RE =
  /googlebot|bingbot|baiduspider|yandex|duckduckbot|semrush|ahrefs|mj12bot|bytespider|gptbot|claudebot|facebookexternalhit|twitterbot|slackbot|discordbot|headlesschrome|lighthouse/i;

export const INTERNAL_HOST_RE = /(?:^|\.)plinthwrite\.com$|\.workers\.dev$|^localhost$|^[0-9.]+$|:/;

// An anchored domain includes its subdomains only when the pattern permits it.
export const REFERRERS: readonly [RegExp, string, string][] = [
  [/^(?:gist\.)?github\.com$/, "github", "referral"],
  [/(?:^|\.)xiaohongshu\.com$|^xhslink\.com$/, "xiaohongshu", "social"],
  [/(?:^|\.)v2ex\.com$/, "v2ex", "community"],
  [/^news\.ycombinator\.com$/, "hn", "community"],
  [/^(?:t\.co|x\.com|twitter\.com)$/, "x", "social"],
  [/(?:^|\.)reddit\.com$/, "reddit", "community"],
  [/(?:^|\.)bilibili\.com$|^b23\.tv$/, "bilibili", "video"],
  [/(?:^|\.)zhihu\.com$/, "zhihu", "community"],
  [/(?:^|\.)juejin\.cn$/, "juejin", "community"],
  [/(?:^|\.)sspai\.com$/, "sspai", "referral"],
  [/(?:^|\.)producthunt\.com$/, "producthunt", "referral"],
  [/^discord\.(?:com|gg)$/, "discord", "community"],
  [/(?:^|\.)google\./, "google", "organic"],
  [/(?:^|\.)bing\.com$/, "bing", "organic"],
  [/(?:^|\.)baidu\.com$/, "baidu", "organic"],
  [/(?:^|\.)duckduckgo\.com$/, "duckduckgo", "organic"],
  [/(?:^|\.)perplexity\.ai$/, "perplexity", "organic"],
  [/^(?:chatgpt\.com|chat\.openai\.com)$/, "chatgpt", "organic"],
  [/^mp\.weixin\.qq\.com$|^servicewechat\.com$/, "wechat", "social"],
  [/(?:^|\.)youtube\.com$|^youtu\.be$/, "youtube", "video"],
];

export function normalizeSource(raw: string | null | undefined): string {
  const val = (raw ?? "").trim().toLowerCase();
  if (!val) return "";
  const mapped = Object.hasOwn(SOURCE_ALIASES, val) ? SOURCE_ALIASES[val] : val;
  return SOURCE_RE.test(mapped) ? mapped : "";
}

export function normalizeMedium(raw: string | null | undefined): string {
  const val = (raw ?? "").trim().toLowerCase();
  return MEDIUM_RE.test(val) ? val : "";
}

export function normalizeCampaign(raw: string | null | undefined): string {
  const val = (raw ?? "").trim().toLowerCase();
  return CAMPAIGN_RE.test(val) ? val : "";
}

export function normalizeSlug(raw: string | null | undefined): string {
  const val = (raw ?? "").trim().toLowerCase();
  return SLUG_RE.test(val) ? val : "";
}

// Use the same URL parser for validation, storage checks and redirection.
const SITE_ORIGIN = "https://plinthwrite.com";

export function parseShortLinkTarget(target: string): URL | null {
  if (!target || /[\r\n\t\\]/.test(target) || target.startsWith("//")) return null;
  try {
    const url = target.startsWith("/") ? new URL(target, SITE_ORIGIN) : new URL(target);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.origin === SITE_ORIGIN || url.origin === "https://docs.plinthwrite.com" ? url : null;
  } catch {
    return null;
  }
}
