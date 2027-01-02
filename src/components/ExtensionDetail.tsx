import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, Copy, Download, ShieldCheck } from "lucide-react";
import { SiteFrame, type FrameProps } from "./SiteFrame";
import { sitePaths } from "@/lib/content";
import { sourceLocale } from "@/lib/languages";
import {
  EXTENSION_CATEGORIES,
  extensionDownloadUrl,
  extensionRepoUrl,
  type ExtensionEntry,
} from "@/lib/extensions-catalog";
import type { Messages } from "@/lib/messages";

export function ExtensionDetail({ locale, ui, selected, copy }: FrameProps & {
  selected: ExtensionEntry;
  copy: Messages["extensionsPage"];
}) {
  const { extensions, themes } = sitePaths(locale);
  const isTheme = selected.categories.includes("themes");
  const [catalog, setCatalog] = useState(extensions);
  const [copiedSha, setCopiedSha] = useState(false);
  useEffect(() => {
    const category = new URLSearchParams(location.search).get("category");
    if (EXTENSION_CATEGORIES.some(value => value === category)) {
      setCatalog(extensions + "?category=" + category + "#catalog");
    }
  }, [extensions]);

  const copySha = async (sha: string) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(sha);
      ok = true;
    } catch {
      try {
        const input = document.createElement("textarea");
        input.value = sha;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        ok = document.execCommand("copy");
        document.body.removeChild(input);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopiedSha(true);
      window.setTimeout(() => setCopiedSha(false), 2000);
    }
  };

  return (
    <SiteFrame locale={locale} ui={ui} page="extensions">
      <main className="wrap package-page">
        <nav className="package-nav">
          <a className="ext-back" href={catalog}><ArrowLeft size={14} />{copy.detail.back}</a>
          {isTheme && <a className="ext-back" href={themes}>{ui.navigation.gallery} →</a>}
        </nav>
        <div className="package-columns">
          <header>
            {selected.official && (
              <span className="ext-official"><ShieldCheck size={12} />{copy.official}</span>
            )}
            <h1>{selected.name}</h1>
            <p>{sourceLocale(locale) === "zh-CN" ? selected.summary.zh : selected.summary.en}</p>
            {isTheme && (
              <a className="package-preview" href={"/themes/" + selected.id + ".webp"}>
                <img src={"/themes/" + selected.id + ".webp"} alt={selected.name} width="900" height="844" />
              </a>
            )}
          </header>
          <section aria-label={selected.id}>
            <dl className="ext-detail-list">
              <div>
                <dt>{copy.detail.id}</dt>
                <dd>
                  <code>{selected.id}</code>
                </dd>
              </div>
              <div>
                <dt>{copy.detail.version}</dt>
                <dd>
                  <code>v{selected.version}</code>
                </dd>
              </div>
              <div>
                <dt>{copy.detail.minPlinth}</dt>
                <dd>
                  <code>{selected.minPlinth}</code>
                </dd>
              </div>
              <div>
                <dt>{copy.detail.categories}</dt>
                <dd className="ext-detail-chips">
                  {selected.categories.map((cat) => (
                    <span key={cat} className="ext-cat-chip">
                      {copy.categories[cat]}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt>{copy.detail.permissions}</dt>
                <dd>
                  {selected.permissions.length === 0
                    ? copy.detail.noPermissions
                    : selected.permissions.join(", ")}
                </dd>
              </div>
              <div>
                <dt>{copy.detail.sha256}</dt>
                <dd className="ext-sha-row">
                  <code>{selected.sha256}</code>
                  <button
                    type="button"
                    className="fonts-reset"
                    onClick={() => copySha(selected.sha256)}
                  >
                    {copiedSha ? (
                      <Check size={12} aria-hidden="true" />
                    ) : (
                      <Copy size={12} aria-hidden="true" />
                    )}
                    {copiedSha ? copy.detail.copied : copy.detail.copySha}
                  </button>
                </dd>
              </div>
            </dl>

            <div className="ext-install-box">
              <h2>{copy.detail.installHeading}</h2>
              <p>{copy.detail.installHint}</p>
            </div>
            <div className="actions package-actions">
              <a
                className="pill solid"
                href={extensionDownloadUrl(selected)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download size={14} aria-hidden="true" />
                {copy.detail.downloadZip}
              </a>
              <a
                className="pill"
                href={extensionRepoUrl(selected)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.detail.visitRepo}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </section>
        </div>
      </main>
    </SiteFrame>
  );
}
