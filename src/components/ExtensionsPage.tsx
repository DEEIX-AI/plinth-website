"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Package,
  Plus,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { SiteFrame, type FrameProps } from "./SiteFrame";
import { EXTENSIONS_SUBMISSION_URLS, mainSiteHref, sitePaths } from "@/lib/content";
import { sourceLocale } from "@/lib/languages";
import {
  EXTENSION_CATEGORIES,
  EXTENSION_COUNT,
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
  const { docs, extensions } = sitePaths(locale);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ExtensionCategory | "all">("all");
  const summaryOf = (ext: ExtensionEntry) => (base === "zh-CN" ? ext.summary.zh : ext.summary.en);

  const selectCategory = (next: ExtensionCategory | "all") => {
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", next);
    window.history.replaceState(window.history.state, "", url);
    setCategory(next);
  };

  // Footer links can preselect a category and still link to a specific package.
  useEffect(() => {
    const filter = new URLSearchParams(window.location.search).get("category");
    setCategory(EXTENSION_CATEGORIES.find((cat) => cat === filter) ?? "all");
  }, []);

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
              href={mainSiteHref(`${docs}/developers/quick-start`)}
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
              onClick={() => selectCategory("all")}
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
                onClick={() => selectCategory(cat)}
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
                    href={mainSiteHref(`${docs}/developers/quick-start`)}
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
                      selectCategory("all");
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
                <a
                  key={ext.id}
                  className="ext-card"
                  href={extensions + "/" + ext.id + (category === "all" ? "" : "?category=" + category)}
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
                </a>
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
    </SiteFrame>
  );
}
