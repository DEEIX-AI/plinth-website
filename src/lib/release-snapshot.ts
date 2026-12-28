import type { Locale } from "./content";
import { getChangelog, getLatestBetaRelease, getLatestRelease } from "./releases";

// All translations in a static build must refer to the same published versions.
async function loadReleases() {
  const release = await getLatestRelease();
  const betaRelease = await getLatestBetaRelease(release.version);
  return { release, betaRelease };
}

let snapshot: ReturnType<typeof loadReleases> | undefined;
export function releaseInfo() {
  if (import.meta.env.DEV) return loadReleases();
  return (snapshot ??= loadReleases());
}

async function loadHistory(locale: Locale) {
  const { release, betaRelease } = await releaseInfo();
  const [changelog, betaChangelog] = await Promise.all([
    getChangelog(locale, release.version, { includePrerelease: false }),
    betaRelease ? getChangelog(locale, betaRelease.version, { includePrerelease: true }) : [],
  ]);
  return { changelog, betaChangelog };
}

const histories: Partial<Record<Locale, ReturnType<typeof loadHistory>>> = {};
export function changelogFor(locale: Locale) {
  if (import.meta.env.DEV) return loadHistory(locale);
  return (histories[locale] ??= loadHistory(locale));
}
