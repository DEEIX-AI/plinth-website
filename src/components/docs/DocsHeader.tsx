"use client";

import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Download, Languages, Menu, Search, X } from "lucide-react";
import { usePathname } from "fumadocs-core/framework";
import { useMessages } from "@/components/Messages";
import { PlinthLogo } from "@/components/PlinthLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { mainSiteHref, type Locale, sitePaths } from "@/lib/content";

export function DocsHeader({
  locale,
  mobileOpen,
  onToggleMobile,
}: {
  locale: Locale;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}) {
  const m = useMessages();
  const isZh = locale === "zh-CN";
  const { home, docs, downloads } = sitePaths(locale);
  const { setOpenSearch } = useSearchContext();
  const pathname = usePathname() || docs;

  const targetLangHref = isZh
    ? pathname.replace(/^\/zh\/docs(?=\/|$)/, "/docs")
    : pathname.replace(/^\/docs(?=\/|$)/, "/zh/docs");

  return (
    <header className="docs-header">
      <div className="docs-header-inner">
        <div className="docs-header-brand">
          <a className="mast-brand" href={mainSiteHref(home)}>
            <PlinthLogo width={92} height={24} />
          </a>
        </div>

        <div className="docs-header-right">
          <nav className="docs-nav-links" aria-label={m.ui.main}>
            <a href={mainSiteHref(home)}>{isZh ? "首页" : "Home"}</a>
          </nav>

          <div className="mast-tools docs-header-tools">
            <button
              type="button"
              className="nav-icon docs-mobile-only"
              onClick={() => setOpenSearch(true)}
              aria-label={isZh ? "搜索文档" : "Search documentation"}
              title={isZh ? "搜索文档" : "Search documentation"}
            >
              <Search size={16} aria-hidden="true" />
            </button>
            <a
              className="nav-icon"
              href={mainSiteHref(targetLangHref)}
              hrefLang={isZh ? "en" : "zh-CN"}
              aria-label={isZh ? "Switch to English" : "切换到简体中文"}
              title={isZh ? "Switch to English" : "切换到简体中文"}
            >
              <Languages size={16} aria-hidden="true" />
            </a>
            <ThemeToggle label={m.ui.toggleTheme} />
            <a className="docs-download-cta" href={mainSiteHref(downloads)}>
              <Download size={13} aria-hidden="true" />
              <span>{m.ui.download}</span>
            </a>
            <button
              type="button"
              className="nav-icon docs-mobile-only"
              data-mobile-navigation-trigger
              aria-label={m.ui.menu}
              aria-expanded={mobileOpen}
              aria-controls="docs-mobile-drawer"
              onClick={onToggleMobile}
            >
              {mobileOpen ? (
                <X size={17} aria-hidden="true" />
              ) : (
                <Menu size={17} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
