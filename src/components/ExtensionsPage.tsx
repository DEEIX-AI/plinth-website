"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Package,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { SiteFrame, type FrameProps } from "./SiteFrame";
import { EXTENSIONS_SUBMISSION_URLS, docsSiteHref, sitePaths } from "@/lib/content";
import { sourceLocale } from "@/lib/languages";
import {
  EXTENSION_CATEGORIES,
  EXTENSION_COUNT,
  extensionDownloadUrl,
  extensionRepoUrl,
  extensionsCatalog,
  type ExtensionCategory,
  type ExtensionEntry,
} from "@/lib/extensions-catalog";
import type { Messages } from "@/lib/messages";

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

export function ExtensionsPage({
  locale,
  ui,
  extensionsPage,
}: FrameProps & Pick<Messages, "extensionsPage">) {
  const copy = extensionsPage;
  const base = sourceLocale(locale);
  const { docs } = sitePaths(locale);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ExtensionCategory | "all">("all");
  const [selected, setSelected] = useState<ExtensionEntry | null>(null);
  const [copiedSha, setCopiedSha] = useState(false);

  const summaryOf = (ext: ExtensionEntry) => (base === "zh-CN" ? ext.summary.zh : ext.summary.en);

  // Sync detail modal with URL hash for shareable links.
  useEffect(() => {
    const applyHash = () => {
      const id = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      const found = id ? extensionsCatalog.find((item) => item.id === id) ?? null : null;
      setSelected(found);
      setCopiedSha(false);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDetail();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  const openDetail = (ext: ExtensionEntry) => {
    setSelected(ext);
    setCopiedSha(false);
    window.history.replaceState(window.history.state, "", `#${encodeURIComponent(ext.id)}`);
  };

  const closeDetail = () => {
    setSelected(null);
    setCopiedSha(false);
    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname + window.location.search,
      );
    }
  };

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

  const categoryCounts = useMemo(() => {
    const counts: Record<ExtensionCategory, number> = {
      languages: 0,
      themes: 0,
      icons: 0,
      templates: 0,
    };
    for (const ext of extensionsCatalog) {
      for (const cat of ext.categories) counts[cat] += 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return extensionsCatalog.filter((ext) => {
      if (category !== "all" && !ext.categories.includes(category)) return false;
      if (q) {
        const hay = normalize(
          `${ext.name} ${ext.id} ${ext.repository} ${ext.summary.en} ${ext.summary.zh}`,
        );
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, category]);

  const stats = [
    [
      copy.stats.totalLabel,
      copy.stats.totalValue.replace("{count}", String(EXTENSION_COUNT)),
    ],
    [copy.stats.categoriesLabel, copy.stats.categoriesValue.replace("{count}", String(EXTENSION_CATEGORIES.length))],
    [copy.stats.verifyLabel, copy.stats.verifyValue],
    [copy.stats.authoringLabel, copy.stats.authoringValue],
  ] as const;

  const countText = copy.showing
    .replace("{count}", String(filtered.length))
    .replace("{total}", String(EXTENSION_COUNT));

  const isCategoryEmpty = category !== "all" && categoryCounts[category] === 0 && !query.trim();

  return (
    <SiteFrame locale={locale} ui={ui} page="extensions">
      <main className="wrap ext-main">
        <section className="comm-hero">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="page-title">{copy.title}</h1>
          <p className="comm-lead">{copy.lead}</p>
          <div className="actions ext-hero-actions">
            <a
              className="pill solid"
              href={docsSiteHref(`${docs}/developers/quick-start`)}
            >
              {copy.createCta}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a
              className="pill"
              href={EXTENSIONS_SUBMISSION_URLS[base]}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.submitCta}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
          <dl className="comm-stats">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="catalog" className="chapter comm-section">
          <div className="ext-controls">
            <label className="fonts-search ext-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
              />
              {query && (
                <button
                  type="button"
                  className="fonts-clear"
                  onClick={() => setQuery("")}
                  aria-label={copy.clearSearch}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </label>
            <span className="fonts-count">{countText}</span>
          </div>

          <div className="ext-tabs" role="tablist" aria-label={copy.eyebrow}>
            <button
              type="button"
              role="tab"
              aria-selected={category === "all"}
              className="ext-tab"
              onClick={() => setCategory("all")}
            >
              <span>{copy.all}</span>
              <span className="ext-tab-count">{EXTENSION_COUNT}</span>
            </button>
            {EXTENSION_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className="ext-tab"
                onClick={() => setCategory(cat)}
              >
                <span>{copy.categories[cat]}</span>
                <span className="ext-tab-count">{categoryCounts[cat]}</span>
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="fonts-empty">
              <Package size={24} className="ext-empty-icon" aria-hidden="true" />
              <h3>{isCategoryEmpty ? copy.categoryEmptyTitle : copy.emptyTitle}</h3>
              <p>{isCategoryEmpty ? copy.categoryEmptyDesc : copy.emptyDesc}</p>
              <div className="actions">
                {isCategoryEmpty ? (
                  <a
                    className="pill solid"
                    href={docsSiteHref(`${docs}/developers/quick-start`)}
                  >
                    {copy.createCta}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    className="pill"
                    onClick={() => {
                      setQuery("");
                      setCategory("all");
                    }}
                  >
                    {copy.clearSearch}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="ext-grid">
              {filtered.map((ext) => (
                <button
                  key={ext.id}
                  type="button"
                  className="ext-card"
                  onClick={() => openDetail(ext)}
                >
                  <div className="ext-card-top">
                    <h3>{ext.name}</h3>
                    <span className="ext-version">v{ext.version}</span>
                  </div>
                  <p className="ext-summary">{summaryOf(ext)}</p>
                  <div className="ext-card-meta">
                    <div className="ext-badges">
                      {ext.official && (
                        <span className="ext-official">
                          <ShieldCheck size={11} aria-hidden="true" />
                          {copy.official}
                        </span>
                      )}
                      {ext.categories.map((cat) => (
                        <span key={cat} className="ext-cat-chip">
                          {copy.categories[cat]}
                        </span>
                      ))}
                    </div>
                    <span className="ext-repo">{ext.repository}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="chapter answers" id="faq" aria-labelledby="ext-faq-title">
          <div>
            <p className="eyebrow">
              02 <i />
              {copy.faqEyebrow}
            </p>
            <h2 id="ext-faq-title">{copy.faqTitle}</h2>
          </div>
          <div>
            {copy.faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={19} aria-hidden />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      {selected && (
        <div
          className="ext-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ext-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDetail();
          }}
        >
          <div className="ext-modal">
            <div className="ext-modal-head">
              <button
                type="button"
                className="ext-back"
                onClick={closeDetail}
              >
                <ArrowLeft size={14} aria-hidden="true" />
                {copy.detail.back}
              </button>
              <button
                type="button"
                className="mac-guide-close"
                aria-label={copy.detail.close}
                onClick={closeDetail}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="ext-modal-title-row">
              <h2 id="ext-modal-title">{selected.name}</h2>
              {selected.official && (
                <span className="ext-official">
                  <ShieldCheck size={12} aria-hidden="true" />
                  {copy.official}
                </span>
              )}
            </div>
            <p className="ext-modal-summary">{summaryOf(selected)}</p>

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
              <h3>{copy.detail.installHeading}</h3>
              <p>{copy.detail.installHint}</p>
            </div>

            <div className="actions ext-modal-actions">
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
          </div>
        </div>
      )}
    </SiteFrame>
  );
}
