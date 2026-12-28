"use client";

import { faDiscord } from "@fortawesome/free-brands-svg-icons/faDiscord";
import { faGithub } from "@fortawesome/free-brands-svg-icons/faGithub";
import { faXTwitter } from "@fortawesome/free-brands-svg-icons/faXTwitter";
import { ArrowUpRight } from "lucide-react";
import { useMessages } from "./Messages";
import { sourceLocale } from "@/lib/languages";
import { LanguageMenu } from "./LanguageMenu";
import { PlinthLogo } from "./PlinthLogo";
import {
  CPUI_URL,
  DISCORD_URL,
  EXTENSIONS_QUICKSTART_URLS,
  ISSUES_URL,
  LICENSE_URL,
  REPO_URL,
  WINC_URLS,
  X_URL,
  docsSiteHref,
  sitePaths,
  type SiteLocale,
  type SitePage,
} from "@/lib/content";

// Font Awesome Free 6 brand icons, CC BY 4.0. https://fontawesome.com/license/free
const [githubWidth, githubHeight, , , githubPath] = faGithub.icon;
const [discordWidth, discordHeight, , , discordPath] = faDiscord.icon;
const [xWidth, xHeight, , , xPath] = faXTwitter.icon;

export function SiteFooter({
  locale,
  currentPath = "home",
}: {
  locale: SiteLocale;
  currentPath?: SitePage;
}) {
  const m = useMessages();
  const base = sourceLocale(locale);
  const { home, downloads, extensions, themeBuilder, docs, privacy } = sitePaths(locale);
  const docsHref = docsSiteHref(docs);
  const groups: Array<{ title: string; links: Array<[string, string]> }> = [
    {
      title: m.ui.software,
      links: [
        [m.ui.download, downloads],
        [m.ui.docs, docsHref],
      ],
    },
    {
      title: m.ui.ecosystem,
      links: [
        [m.ui.extensions, extensions],
        [m.ui.themeBuilder, themeBuilder],
        [m.ui.quickstart, EXTENSIONS_QUICKSTART_URLS[base]],
      ],
    },
    {
      title: m.ui.community,
      links: [
        [m.ui.sourceCode, REPO_URL],
        [m.ui.issues, ISSUES_URL],
        [m.ui.privacy, privacy],
      ],
    },
  ];
  const socials: Array<{ label: string; href: string; viewBox: string; path: string }> = [
    {
      label: "GitHub",
      href: REPO_URL,
      viewBox: `0 0 ${githubWidth} ${githubHeight}`,
      path: String(githubPath),
    },
    {
      label: "Discord",
      href: DISCORD_URL,
      viewBox: `0 0 ${discordWidth} ${discordHeight}`,
      path: String(discordPath),
    },
    {
      label: "X",
      href: X_URL,
      viewBox: `0 0 ${xWidth} ${xHeight}`,
      path: String(xPath),
    },
  ];
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <a href={home} className="footer-logo">
              <PlinthLogo width={96} height={25} />
            </a>
            <p className="footer-lead">{m.ui.footerLead}</p>
            <div className="footer-social">
              {socials.map(({ label, href, viewBox, path }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                >
                  <svg width="15" height="15" viewBox={viewBox} fill="currentColor" aria-hidden="true">
                    <path d={path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
          {groups.map(({ title, links }) => (
            <div className="footer-col" key={title}>
              <h3>{title}</h3>
              <div className="footer-links">
                {links.map(([label, href]) => {
                  const external = href.startsWith("https:") && href !== docsHref;
                  if (external) {
                    return (
                      <a
                        href={href}
                        key={href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {label}
                        <ArrowUpRight size={11} aria-hidden="true" />
                      </a>
                    );
                  }
                  if (href === docsHref) {
                    return (
                      <a href={href} key={href}>
                        {label}
                      </a>
                    );
                  }
                  return (
                    <a href={href} key={href}>
                      {label}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="colophon">
          <div className="colophon-meta">
            <span>© 2026 Plinth</span>
            <span className="colophon-sep" aria-hidden="true">
              ·
            </span>
            <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">
              GPL-3.0
            </a>
            <span className="colophon-sep" aria-hidden="true">
              ·
            </span>
            <span>
              {m.ui.based}
              <a href={WINC_URLS[base]} target="_blank" rel="noopener noreferrer">
                Winc
              </a>
            </span>
            <span className="colophon-sep" aria-hidden="true">
              ·
            </span>
            <span>
              {m.ui.design}
              <a href={CPUI_URL} target="_blank" rel="noopener noreferrer">
                cpui.io
              </a>
            </span>
          </div>
          <LanguageMenu locale={locale} page={currentPath} placement="top" />
        </div>
      </div>
    </footer>
  );
}
