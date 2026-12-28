export const ATTRIBUTION_STORAGE_KEY = "plinth.site.attribution";

export interface SiteAttribution {
  source: string;
  medium: string;
  campaign: string;
}

const SOURCE_RE = /^[a-z0-9][a-z0-9._-]{0,47}$/;
const MEDIUM_RE = /^[a-z0-9_-]{1,32}$/;
const CAMPAIGN_RE = /^[a-z0-9][a-z0-9._-]{0,63}$/;

export function readSiteAttribution(): SiteAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SiteAttribution>;
    const source = typeof parsed.source === "string" ? parsed.source.trim().toLowerCase() : "";
    if (!SOURCE_RE.test(source)) return null;
    const rawMedium = typeof parsed.medium === "string" ? parsed.medium.trim().toLowerCase() : "";
    const rawCampaign =
      typeof parsed.campaign === "string" ? parsed.campaign.trim().toLowerCase() : "";
    return {
      source,
      medium: MEDIUM_RE.test(rawMedium) ? rawMedium : "",
      campaign: CAMPAIGN_RE.test(rawCampaign) ? rawCampaign : "",
    };
  } catch {
    return null;
  }
}

export function withDownloadAttribution(
  rawUrl: string,
  attribution: SiteAttribution | null,
): string {
  if (!attribution?.source || attribution.source === "direct") {
    return rawUrl;
  }
  const source = attribution.source.trim().toLowerCase();
  if (!SOURCE_RE.test(source)) {
    return rawUrl;
  }
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return rawUrl;
  }
  if (parsed.pathname.endsWith("/SHA256SUMS")) {
    return rawUrl;
  }
  const isDlHost = parsed.hostname.toLowerCase() === "dl.plinthwrite.com";
  const hasSiteSrc = parsed.searchParams.get("src") === "site";
  if (!isDlHost && !hasSiteSrc) {
    return rawUrl;
  }
  parsed.searchParams.set("ref", source);
  const campaign = attribution.campaign?.trim().toLowerCase() ?? "";
  if (CAMPAIGN_RE.test(campaign)) {
    parsed.searchParams.set("campaign", campaign);
  }
  return parsed.toString();
}
