import { ArrowUpRightIcon } from "lucide-react";
import type { SiteLocale } from "@/lib/content";
import { getMessages } from "@/lib/messages";
import type { ChangelogEntry } from "@/lib/releases";
import { ReleaseNotes } from "./ReleaseNotes";

export function Releases({ locale, entries, stableVersion }: {
  locale: SiteLocale;
  entries: ChangelogEntry[];
  stableVersion: string;
}) {
  const { changelogPage: copy } = getMessages(locale);
  return (
    <section id="releases" className="dl-releases" aria-label={copy.eyebrow}>
      <div className="cl-layout">
        <aside className="cl-rail">
          <h2 className="dl-releases-title">{copy.eyebrow}</h2>
          <p className="cl-lead">{copy.lead}</p>
          <dl className="cl-meta">
            <div><dt>{copy.latest}</dt><dd>v{stableVersion}</dd></div>
            <div><dt>{copy.totalReleases}</dt><dd>{entries.length}</dd></div>
          </dl>
          <nav className="cl-jumps" aria-label={copy.totalReleases}>
            {entries.map(entry => (
              <a key={entry.version} href={"#v" + entry.version}>
                <span>v{entry.version}</span><time dateTime={entry.date}>{entry.date}</time>
              </a>
            ))}
          </nav>
        </aside>
        <div className="cl-timeline">
          {!entries.length && <p className="cl-empty">{copy.empty}</p>}
          {entries.map(entry => {
            const latest = entry.version === stableVersion;
            return (
              <article className="cl-entry" key={entry.version} id={"v" + entry.version} data-latest={latest || undefined}>
                <span className="cl-dot" aria-hidden="true" />
                <header className="cl-entry-head">
                  <div className="cl-entry-version-row">
                    <h3><a href={"#v" + entry.version}>v{entry.version}</a></h3>
                    <time dateTime={entry.date}>{entry.date}</time>
                    {latest && <span className="dl-latest-pill">{copy.latest}</span>}
                    {entry.version.includes("-") && <span className="dl-latest-pill cl-beta">{copy.beta}</span>}
                  </div>
                  <a className="text-link cl-entry-ext" href={entry.releaseUrl} target="_blank" rel="noopener noreferrer">
                    {copy.viewOnGithub} <ArrowUpRightIcon size={13} aria-hidden="true" />
                  </a>
                </header>
                <ReleaseNotes entry={entry} copy={copy} expanded={latest} />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
