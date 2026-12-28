import { getMessages } from "@/lib/messages";
import { ArrowUpRight } from "lucide-react";
import { REPO_URL, type SiteLocale } from "@/lib/content";

const storageRows = [
  {
    platform: "macOS",
    config: "~/Library/Application Support/Plinth/config.json",
    state: "~/Library/Application Support/Plinth",
    cache: "~/Library/Caches/io.github.loosand.plinth",
    logs: "~/Library/Logs/Plinth",
  },
  {
    platform: "Windows",
    config: "%APPDATA%\\Plinth\\config.json",
    state: "%LOCALAPPDATA%\\Plinth",
    cache: "%LOCALAPPDATA%\\Plinth\\Cache",
    logs: "%LOCALAPPDATA%\\Plinth\\Logs",
  },
  {
    platform: "Linux",
    config: "$XDG_CONFIG_HOME/plinth/config.json",
    state: "$XDG_STATE_HOME/plinth",
    cache: "$XDG_CACHE_HOME/plinth",
    logs: "$XDG_STATE_HOME/plinth/logs",
  },
];
export function PrivacyPage({ locale }: { locale: SiteLocale }) {
  const m = getMessages(locale);
  const copy = m.privacy;
  return (
    <main className="wrap privacy-page">
      <div className="page-head">
        <div>
          <p className="eyebrow">
            Plinth <i /> {copy.eyebrow}
          </p>
          <h1 className="page-title">{copy.title}</h1>
        </div>
        <p>{copy.lead}</p>
      </div>
      <div className="policy">
        <nav aria-label={m.ui.privacyNav}>
          <a href="#network">{copy.networkSection.title}</a>
          <a href="#protection">{m.protection.label}</a>
          <a href="#storage">{copy.storageTitle}</a>
          <a href="#report">{copy.feedbackTitle}</a>
        </nav>
        <div>
          <section id="network">
            <h2>{copy.networkSection.title}</h2>
            {copy.networkSection.bullets?.map((item) => (
              <div key={item.label}>
                <h3>{item.label}</h3>
                <p>{item.detail}</p>
              </div>
            ))}
            {copy.networkSection.paragraphs?.map((para) => <p key={para}>{para}</p>)}
            <p>{m.ui.languagePrivacy}</p>
          </section>
          <section id="protection">
            <h2>{m.protection.label}</h2>
            <p>{m.protection.boundary}</p>
            {[m.protection.conflict, m.protection.history, m.protection.updates].map(
              ({ title, body }) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              ),
            )}
          </section>
          <section id="storage">
            <h2>{copy.storageTitle}</h2>
            <p>{copy.storageIntro}</p>
            {storageRows.map((row) => (
              <details key={row.platform}>
                <summary>
                  {row.platform}
                  <span>+</span>
                </summary>
                <dl>
                  {[row.config, row.state, row.cache, row.logs].map((path, i) => (
                    <div key={path}>
                      <dt>{copy.storageHeaders[i]}</dt>
                      <dd>
                        <code>{path}</code>
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            ))}
            <ul>
              {copy.storageNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
          <section id="report">
            <h2>{copy.feedbackTitle}</h2>
            {copy.feedbackParagraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <div className="actions">
              <a className="text-link" href={REPO_URL + "/issues/new/choose"}>
                {copy.issuesLabel}
                <ArrowUpRight size={15} />
              </a>
              <a className="text-link" href={REPO_URL + "/security/advisories/new"}>
                {copy.securityLabel}
                <ArrowUpRight size={15} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
