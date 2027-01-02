"use client";

import { useMessages } from "./Messages";
import { faDiscord } from "@fortawesome/free-brands-svg-icons/faDiscord";
import { faGithub } from "@fortawesome/free-brands-svg-icons/faGithub";
import { Download, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { LanguageMenu, LanguageSuggestion } from "./LanguageMenu";
import { PlinthLogo } from "./PlinthLogo";
import { TryEditorButton } from "./TryEditorButton";
import { ThemeToggle } from "./ThemeToggle";
import {
  DISCORD_URL,
  REPO_URL,
  mainSiteHref,
  type SiteLocale,
  sitePaths,
  type SitePage,
} from "@/lib/content";

// Font Awesome Free 6 brand icons, CC BY 4.0. https://fontawesome.com/license/free
const [githubWidth, githubHeight, , , githubPath] = faGithub.icon;
const [discordWidth, discordHeight, , , discordPath] = faDiscord.icon;

export function Navbar({
  locale,
  currentPath = "home",
}: {
  locale: SiteLocale;
  currentPath?: SitePage;
}) {
  const m = useMessages();
  const { home, releases, extensions, themes, docs, downloads } = sitePaths(locale);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);

  const isPrimaryDownload = currentPath !== "home" && currentPath !== "downloads";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    header.current?.querySelector<HTMLAnchorElement>("nav a")?.focus();
    const dismiss = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <>
      <header
        ref={header}
        className="masthead"
        data-scrolled={scrolled}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
            closeMenu();
          }
        }}
        onKeyDown={(e) => {
          if (open && e.key === "Escape") {
            setOpen(false);
            menu.current?.focus();
          }
        }}
      >
        <div className="wrap mast-inner">
          <a className="mast-brand" href={home} onClick={closeMenu}>
            <PlinthLogo width={99} height={26} />
          </a>
          <div className="mast-right">
            <nav id="site-links" data-open={open} aria-label={m.ui.main}>
              <a href={mainSiteHref(docs)} onClick={closeMenu}>{m.ui.docs}</a>
              <a
                href={extensions}
                aria-current={currentPath === "extensions" ? "page" : undefined}
                onClick={closeMenu}
              >
                {m.ui.extensions}
              </a>
              <a
                href={themes}
                aria-current={currentPath === "themes" ? "page" : undefined}
                onClick={closeMenu}
              >
                {m.ui.navigation.themes}
              </a>
              <a href={releases} onClick={closeMenu}>{m.ui.changelog}</a>
              <TryEditorButton
                workspace="journal"
                className="nav-trial"
                label={m.ui.live}
                showIcon={false}
                onOpen={() => {
                  if (open) menu.current?.focus();
                  closeMenu();
                }}
              />
            </nav>
            <div className="mast-tools">
              <LanguageMenu locale={locale} page={currentPath} compact />
              <a
                className="nav-icon"
                href={DISCORD_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Discord"
                title="Discord"
                onClick={closeMenu}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox={`0 0 ${discordWidth} ${discordHeight}`}
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={String(discordPath)} />
                </svg>
              </a>
              <a
                className="nav-icon"
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Plinth · GitHub"
                title="GitHub"
                onClick={closeMenu}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox={`0 0 ${githubWidth} ${githubHeight}`}
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={String(githubPath)} />
                </svg>
              </a>
              <ThemeToggle label={m.ui.toggleTheme} />
              <a
                className="nav-download-cta"
                data-variant={isPrimaryDownload ? "primary" : "secondary"}
                href={currentPath === "downloads" ? "#packages" : downloads}
                aria-current={currentPath === "downloads" ? "page" : undefined}
                onClick={closeMenu}
              >
                <Download size={13} aria-hidden="true" />
                <span>{m.ui.download}</span>
              </a>
              <button
                className="menu-toggle nav-icon"
                type="button"
                ref={menu}
                aria-controls="site-links"
                aria-label={m.ui.menu}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                {open ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>
      </header>
      <LanguageSuggestion locale={locale} page={currentPath} />
    </>
  );
}
