import type { ReactNode } from "react";
import type { Messages } from "@/lib/messages";
import type { SiteLocale, SitePage } from "@/lib/content";
import { MessagesProvider } from "./Messages";
import { HomePlayground } from "./Playback";
import { Navbar } from "./Navbar";
import { SiteFooter } from "./SiteFooter";

export type FrameProps = { locale: SiteLocale; ui: Messages["ui"] };

export function SiteFrame({
  locale,
  ui,
  page,
  children,
}: FrameProps & {
  page: SitePage;
  children: ReactNode;
}) {
  return (
    <MessagesProvider messages={{ ui }}>
      <div className="website">
        <HomePlayground locale={locale}>
          <Navbar locale={locale} currentPath={page} />
          {children}
          <SiteFooter locale={locale} />
        </HomePlayground>
      </div>
    </MessagesProvider>
  );
}
