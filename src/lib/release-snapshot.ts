import englishNotes from "../../content/notes.en.md?raw";
import chineseNotes from "../../content/notes.zh-CN.md?raw";
import type { Locale } from "./content";
import { parseChangelogMarkdown, compareSemver, getChangelog, getLatestBetaRelease, getLatestRelease } from "./releases";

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

async function loadArchive() {
  const { release, betaRelease } = await releaseInfo();
  const latest = betaRelease?.version ?? release.version;
  const load = (locale: Locale) => getChangelog(locale, latest, { includePrerelease: true });
  const [english, chinese] = await Promise.all([load("en"), load("zh-CN")]);
  // Keep every alternate URL valid even if one translation arrives later.
  function combine(preferred: typeof english, fallback: typeof english) {
    return [...new Map([...fallback, ...preferred].map(entry => [entry.version, entry])).values()]
      .sort((a, b) => b.date.localeCompare(a.date) || compareSemver(b.version, a.version));
  }
  return { en: combine(english, chinese), "zh-CN": combine(chinese, english) };
}

function indexNotes(markdown: string) {
  return new Map(parseChangelogMarkdown(markdown).map(note => [note.version, note]));
}

const notes = { en: indexNotes(englishNotes), "zh-CN": indexNotes(chineseNotes) };

let archive: ReturnType<typeof loadArchive> | undefined;
export async function changelogFor(locale: Locale) {
  const data = await (import.meta.env.DEV ? loadArchive() : (archive ??= loadArchive()));
  return data[locale].map(entry => {
    const note = notes[locale].get(entry.version);
    if (!note || note.bullets.length !== entry.bullets.length) return entry;
    return { ...note, date: entry.date, releaseUrl: entry.releaseUrl };
  });
}
