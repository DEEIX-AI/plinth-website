"use client";

import type * as PageTree from "fumadocs-core/page-tree";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { DocsArticlePage } from "./DocsArticlePage";
import { DocsIndex } from "./DocsIndex";
import { MessagesProvider } from "../Messages";
import type { Messages } from "@/lib/messages";
import type { RenderedDoc } from "@/lib/docs/loader";
import { useState, type ReactNode } from "react";
import { DocsHeader } from "@/components/docs/DocsHeader";
import { DocsProvider } from "@/components/docs/DocsProvider";
import { DocsSidebar } from "@/components/docs/DocsSidebar";
import type { Locale } from "@/lib/content";

interface DocsShellProps {
  locale: Locale;
  tree: PageTree.Root;
  version: string;
  ui: Messages["ui"];
  pathname: string;
  toc: RenderedDoc["toc"];
  article: Pick<RenderedDoc, "title" | "rawMarkdown"> | null;
  children: ReactNode;
}

export function DocsShell({ locale, tree, ui, version, pathname, toc, article, children }: DocsShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <MessagesProvider messages={{ ui }}>
      <div className="plinth-docs-root">
        <DocsProvider locale={locale} pathname={pathname}>
          <DocsHeader
            locale={locale}
            mobileOpen={mobileMenuOpen}
            onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
          />
          <DocsSidebar
            locale={locale}
            version={version}
            tree={tree}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
          <DocsLayout
            tree={tree}
            sidebar={{ enabled: false }}
            nav={{ enabled: false }}
            searchToggle={{ enabled: false }}
            themeSwitch={{ enabled: false }}
            containerProps={{ className: "docs-layout" }}
          >
            {article ? (
              <DocsArticlePage locale={locale} doc={{ ...article, toc }}>
                {children}
              </DocsArticlePage>
            ) : (
              <DocsIndex locale={locale} doc={{ toc }} />
            )}
          </DocsLayout>
        </DocsProvider>
      </div>
    </MessagesProvider>
  );
}
