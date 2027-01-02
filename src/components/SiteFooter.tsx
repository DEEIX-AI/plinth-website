import { ArrowUpRight } from "lucide-react";
import { useMessages } from "./Messages";
import { sourceLocale } from "@/lib/languages";
import { PlinthLogo } from "./PlinthLogo";
import { TryEditorButton } from "./TryEditorButton";
import {
  CPUI_URL,
  DISCORD_URL,
  ISSUES_URL,
  LICENSE_URL,
  REPO_URL,
  WINC_URLS,
  X_URL,
  mainSiteHref,
  sitePaths,
  type SiteLocale,
} from "@/lib/content";

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}<ArrowUpRight size={12} aria-hidden="true" />
    </a>
  );
}

export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const { ui } = useMessages();
  const nav = ui.navigation;
  const { home, releases, downloads, extensions, themes, themeBuilder, docs, privacy } = sitePaths(locale);
  const guide = (path: string) => mainSiteHref(docs + "/" + path);

  return (
    <footer className="site-footer">
      <div className="wrap footer-main">
        <div className="footer-brand">
          <div className="footer-signature">
            <a href={home} className="footer-logo">
              <PlinthLogo width={96} height={25} />
            </a>
            <span>© {new Date().getFullYear()}</span>
          </div>
          <div className="footer-legal">
            <a href={privacy}>{ui.privacy}</a>
            <ExternalLink href={LICENSE_URL}>GPL-3.0</ExternalLink>
          </div>
          <p>{ui.based}<ExternalLink href={WINC_URLS[sourceLocale(locale)]}>Winc</ExternalLink></p>
          <p>{ui.design}<ExternalLink href={CPUI_URL}>cpui.io</ExternalLink></p>
          <div className="footer-social">
            <ExternalLink href={REPO_URL}>GitHub</ExternalLink>
            <ExternalLink href={DISCORD_URL}>Discord</ExternalLink>
            <ExternalLink href={X_URL}>Twitter</ExternalLink>
          </div>
        </div>
        <div className="footer-col">
          <h2>Plinth</h2>
          <a href={downloads}>{ui.download}</a>
          <TryEditorButton showIcon={false} className="footer-trial" workspace="journal" label={ui.live} />
          <a href={releases}>{ui.changelog}</a>
          <a href={home + "#performance"}>{nav.performance}</a>
          <a href={home + "#faq"}>{ui.faq}</a>
        </div>
        <div className="footer-col">
          <h2>{nav.guide}</h2>
          <a href={guide("getting-started/quick-start")}>{nav.start}</a>
          <a href={guide("getting-started/install")}>{nav.install}</a>
          <a href={guide("getting-started/migrating")}>{nav.migrate}</a>
          <a href={guide("customization/shortcuts")}>{nav.shortcuts}</a>
          <a href={guide("workspace/data-and-backups")}>{nav.recovery}</a>
          <a href={guide("guides/troubleshooting")}>{nav.trouble}</a>
        </div>
        <div className="footer-col">
          <h2>{nav.ecosystem}</h2>
          <a href={extensions}>{nav.catalog}</a>
          <a href={themes}>{nav.gallery}</a>
          <a href={themeBuilder}>{ui.themeBuilder}</a>
          <a href={extensions + "?category=languages#catalog"}>{nav.languages}</a>
          <a href={extensions + "?category=templates#catalog"}>{nav.templates}</a>
        </div>
        <div className="footer-col">
          <h2>{nav.development}</h2>
          <a href={guide("developers/overview")}>{nav.developerDocs}</a>
          <a href={guide("developers/quick-start")}>{ui.quickstart}</a>
          <a href={guide("developers/custom-themes")}>{nav.makeTheme}</a>
          <a href={guide("developers/publishing")}>{nav.submit}</a>
          <a href={guide("developers/contributing")}>{nav.contribute}</a>
          <ExternalLink href={ISSUES_URL}>{ui.issues}</ExternalLink>
        </div>
      </div>
    </footer>
  );
}
