"use client";

import { faGithub } from "@fortawesome/free-brands-svg-icons/faGithub";
import type * as PageTree from "fumadocs-core/page-tree";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import {
  Activity,
  AppWindow,
  ArrowLeftRight,
  Blocks,
  BookOpen,
  Boxes,
  ChevronDown,
  ClipboardCopy,
  Code2,
  Columns2,
  Compass,
  Database,
  Download,
  Eye,
  FileCode2,
  FileJson,
  FileText,
  FolderOpen,
  FolderTree,
  GitBranch,
  HardDrive,
  Image as ImageIcon,
  Keyboard,
  Languages,
  Layers,
  LayoutGrid,
  LifeBuoy,
  Link2,
  Palette,
  PanelLeft,
  PenLine,
  Puzzle,
  Rocket,
  Save,
  Search,
  Settings2,
  Share2,
  ShieldCheck,
  Sigma,
  Slash,
  SlidersHorizontal,
  Sparkles,
  Store,
  Table2,
  Tags,
  Terminal,
  Upload,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { usePathname } from "fumadocs-core/framework";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useMessages } from "@/components/Messages";
import { REPO_URL, mainSiteHref, sitePaths, type Locale } from "@/lib/content";

const [githubWidth, githubHeight, , , githubPath] = faGithub.icon;

const SECTION_ICONS: Record<string, LucideIcon> = {
  快速开始: Rocket,
  "Quick Start": Rocket,
  认识界面: LayoutGrid,
  "User Interface": LayoutGrid,
  写作与排版: PenLine,
  Writing: PenLine,
  文件与工作区: FolderOpen,
  "Files & Workspaces": FolderOpen,
  个性化与设置: SlidersHorizontal,
  Customization: SlidersHorizontal,
  实用指南: BookOpen,
  "How-Tos": BookOpen,
  扩展与开发者: Puzzle,
  "Extensions & Developers": Puzzle,
};

const PAGE_ICONS: Record<string, LucideIcon> = {
  "getting-started/quick-start": Rocket,
  "getting-started/install": Download,
  "getting-started/philosophy": ShieldCheck,
  "getting-started/migrating": ArrowLeftRight,
  "interface/window": AppWindow,
  "interface/sidebar-and-outline": PanelLeft,
  "interface/tabs-and-splits": Columns2,
  "interface/command-palette": Compass,
  "interface/status-bar": Activity,
  "writing/live-preview": Eye,
  "writing/markdown": FileText,
  "writing/editing-and-toolbar": PenLine,
  "writing/slash-commands": Slash,
  "writing/writing-modes": Sparkles,
  "writing/tables": Table2,
  "writing/links": Link2,
  "writing/images": ImageIcon,
  "writing/math": Sigma,
  "writing/diagrams-and-code": Code2,
  "writing/front-matter": Tags,
  "writing/cjk-and-spellcheck": Languages,
  "workspace/folders-and-files": FolderTree,
  "workspace/search-and-replace": Search,
  "workspace/file-previews": Eye,
  "workspace/autosave-and-conflicts": Save,
  "workspace/data-and-backups": HardDrive,
  "workspace/export-and-sync": Share2,
  "customization/settings-and-config": Settings2,
  "customization/themes-and-typography": Palette,
  "customization/shortcuts": Keyboard,
  "customization/extensions": Store,
  "guides/copy-and-paste": ClipboardCopy,
  "guides/command-line": Terminal,
  "guides/terminal-and-ai": Sparkles,
  "guides/troubleshooting": LifeBuoy,
  "developers/overview": Layers,
  "developers/quick-start": Rocket,
  "developers/manifest": FileJson,
  "developers/custom-themes": Palette,
  "developers/theme-tokens": Database,
  "developers/permissions-and-security": ShieldCheck,
  "developers/publishing": Upload,
  "developers/maintenance": Wrench,
  "developers/contributing": GitBranch,
  "developers/contributes/icon-themes": Boxes,
  "developers/contributes/templates": FileCode2,
  "developers/contributes/language-packs": Languages,
  "developers/contributes/themes": Palette,
  "developers/contributes/commands-and-ui": Blocks,
  "developers/contributes/formatters-and-lsp": Code2,
};

interface NavigationSection {
  id: string;
  name: ReactNode;
  icon: LucideIcon;
  hasDividerBefore: boolean;
  children: PageTree.Node[];
}

function normalizePath(p: string): string {
  if (p.length > 1 && p.endsWith("/")) return p.slice(0, -1);
  return p;
}

function extractSlugFromUrl(url: string): string {
  const clean = normalizePath(url).split("#")[0].split("?")[0];
  return clean.replace(/^\/(?:zh\/)?docs\/?/, "");
}

function getNavigationSections(tree: PageTree.Root): NavigationSection[] {
  const sections: NavigationSection[] = [];
  let pendingDivider = false;

  for (const node of tree.children) {
    if (node.type === "separator") {
      pendingDivider = true;
      continue;
    }
    if (node.type !== "folder") continue;
    const nameStr = typeof node.name === "string" ? node.name : "";
    sections.push({
      id: node.$id ?? `folder-${sections.length}-${nameStr}`,
      name: node.name,
      icon: SECTION_ICONS[nameStr] ?? BookOpen,
      hasDividerBefore: pendingDivider,
      children: node.children,
    });
    pendingDivider = false;
  }

  return sections;
}

function nodeContainsPath(node: PageTree.Node, pathname: string): boolean {
  if (node.type === "separator") return false;
  if (node.type === "page") return normalizePath(node.url) === pathname;
  if (node.index && normalizePath(node.index.url) === pathname) return true;
  return node.children.some((child) => nodeContainsPath(child, pathname));
}

function getDefaultOpen(sections: NavigationSection[], pathname: string): number {
  const index = sections.findIndex((section) =>
    section.children.some((node) => nodeContainsPath(node, pathname)),
  );
  return index === -1 ? 0 : index;
}

function useMobileDialog(active: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) return;
    const dialog = dialogRef.current;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const focusableSelector =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const getFocusableElements = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(focusableSelector) ?? []).filter(
        (element) => !element.closest("[inert]"),
      );
    getFocusableElements()?.[0]?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      const focusableElements = getFocusableElements();
      if (event.key !== "Tab" || !focusableElements?.length) return;
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      const focusTarget =
        previousFocus &&
        previousFocus !== document.body &&
        previousFocus.isConnected
          ? previousFocus
          : document.querySelector<HTMLElement>(
              "[data-mobile-navigation-trigger]",
            );
      focusTarget?.focus({ preventScroll: true });
    };
  }, [active, onClose]);

  return dialogRef;
}

export function DocsSidebar({
  version,
  locale,
  tree,
  mobileOpen,
  onCloseMobile,
}: {
  version: string;
  locale: Locale;
  tree: PageTree.Root;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const m = useMessages();
  const isZh = locale === "zh-CN";
  const pathname = normalizePath(usePathname() || (isZh ? "/zh/docs" : "/docs"));
  const { setOpenSearch } = useSearchContext();
  const sections = useMemo(() => getNavigationSections(tree), [tree]);
  const mobileDialogRef = useMobileDialog(mobileOpen, onCloseMobile);
  const { home, downloads } = sitePaths(locale);

  return (
    <>
      <aside
        className="docs-sidebar"
        aria-label={isZh ? "文档导航" : "Documentation navigation"}
      >
        <div className="docs-sb-version">
          <span className="docs-sb-version-label">
            {isZh ? "Plinth 文档" : "Plinth Docs"}
          </span>
          <span className="docs-sb-version-tag">{`v${version}`}</span>
        </div>

        <SearchButton
          label={isZh ? "搜索文档" : "Search"}
          ariaLabel={isZh ? "搜索文档" : "Search documentation"}
          onClick={() => setOpenSearch(true)}
        />

        <SidebarNavigation sections={sections} pathname={pathname} />

        <SidebarFooter locale={locale} />
      </aside>

      {mobileOpen ? (
        <div
          id="docs-mobile-drawer"
          ref={mobileDialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={isZh ? "文档导航" : "Documentation navigation"}
          className="docs-mobile-drawer"
        >
          <div className="docs-mobile-drawer-inner">
            <div className="docs-mobile-quick-links">
              <a href={mainSiteHref(home)} onClick={onCloseMobile}>
                {isZh ? "首页" : "Home"}
              </a>
              <a href={mainSiteHref(downloads)} onClick={onCloseMobile}>
                {m.ui.download}
              </a>
            </div>
            <div className="docs-mobile-drawer-search">
              <SearchButton
                label={isZh ? "搜索文档" : "Search"}
                ariaLabel={isZh ? "搜索文档" : "Search documentation"}
                onClick={() => {
                  onCloseMobile();
                  setOpenSearch(true);
                }}
              />
            </div>
            <div
              data-docs-sidebar-viewport
              className="docs-mobile-drawer-scroll"
            >
              <SidebarNavigation
                sections={sections}
                pathname={pathname}
                mobile
                onNavigate={onCloseMobile}
              />
            </div>
            <SidebarFooter locale={locale} />
          </div>
        </div>
      ) : null}
    </>
  );
}

function SearchButton({
  label,
  ariaLabel,
  onClick,
}: {
  label: string;
  ariaLabel: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="docs-sb-search"
      onClick={onClick}
      aria-label={ariaLabel}
    >
      <Search size={15} strokeWidth={1.6} aria-hidden="true" className="docs-sb-search-icon" />
      <span className="docs-sb-search-label">{label}</span>
      <kbd className="docs-sb-search-kbd">
        <span>&#8984;</span>K
      </kbd>
    </button>
  );
}

function SidebarNavigation({
  sections,
  pathname,
  mobile = false,
  onNavigate,
}: {
  sections: NavigationSection[];
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const [expandedSection, setExpandedSection] = useState<{
    pathname: string;
    sections: NavigationSection[];
    index: number;
    closingIndex?: number;
  }>(() => ({
    pathname,
    sections,
    index: getDefaultOpen(sections, pathname),
  }));

  if (
    expandedSection.pathname !== pathname ||
    expandedSection.sections !== sections
  ) {
    setExpandedSection({
      pathname,
      sections,
      index: getDefaultOpen(sections, pathname),
    });
  }

  const currentOpen = expandedSection.index;
  const navigationId = useId();
  const navigationRef = useRef<HTMLDivElement>(null);

  const scrollActiveItem = useCallback(() => {
    const navigation = navigationRef.current;
    const viewport = navigation?.closest<HTMLElement>(
      "[data-docs-sidebar-viewport]",
    );
    const element = navigation?.querySelector<HTMLAnchorElement>(
      'a[data-active="true"]',
    );
    if (!element || !viewport || viewport.getClientRects().length === 0) return;

    const elementRect = element.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();
    if (viewportRect.height === 0) return;

    for (
      let parent = element.parentElement;
      parent && parent !== viewport;
      parent = parent.parentElement
    ) {
      const parentRect = parent.getBoundingClientRect();
      if (
        elementRect.top < parentRect.top - 1 ||
        elementRect.bottom > parentRect.bottom + 1
      ) {
        return;
      }
    }

    const top = viewportRect.top + 16;
    const bottom = viewportRect.bottom - (mobile ? 16 : 32);
    const offset =
      elementRect.top < top
        ? elementRect.top - top
        : elementRect.bottom > bottom
          ? elementRect.bottom - bottom
          : 0;
    if (offset !== 0) {
      viewport.scrollBy({ top: offset, behavior: "instant" });
    }
  }, [mobile]);

  useEffect(() => {
    scrollActiveItem();
  }, [pathname, currentOpen, scrollActiveItem]);

  const content = (
    <div
      ref={navigationRef}
      data-pathname={pathname}
      className="docs-sb-sections"
    >
      {sections.map((section, index) => {
        const panelId = `${navigationId}-section-${index}`;
        const isOpen = currentOpen === index;
        const Icon = section.icon;

        return (
          <div
            key={section.id}
            className="docs-sb-section"
            data-divider={section.hasDividerBefore ? "true" : undefined}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              data-open={isOpen ? "true" : "false"}
              className={mobile ? "docs-sb-group-btn docs-sb-group-btn-mobile" : "docs-sb-group-btn"}
              onClick={() =>
                setExpandedSection({
                  pathname,
                  sections,
                  index: isOpen ? -1 : index,
                  closingIndex: currentOpen,
                })
              }
            >
              <span className="docs-sb-group-icon">
                <Icon size={16} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="docs-sb-group-title">{section.name}</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className="docs-sb-chevron"
              />
            </button>

            <div
              id={panelId}
              inert={!isOpen}
              className="docs-sb-panel"
              onTransitionEnd={(event) => {
                if (isOpen && event.propertyName === "grid-template-rows") scrollActiveItem();
              }}
            >
              <div className="docs-sb-panel-inner">
                {/* Keep the outgoing links during collapse without rendering the entire tree. */}
                {(isOpen || expandedSection.closingIndex === index) && (
                  <NavigationNodes
                    nodes={section.children}
                    pathname={pathname}
                    onNavigate={onNavigate}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  if (mobile) return content;

  return (
    <nav data-docs-sidebar-viewport className="docs-sb-viewport">
      {content}
    </nav>
  );
}

function NavigationNodes({
  nodes,
  pathname,
  onNavigate,
}: {
  nodes: PageTree.Node[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="docs-sb-nodes">
      {nodes.map((node, index) => (
        <NavigationNode
          key={node.$id ?? getNodeKey(node, index)}
          node={node}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
}

function getNodeKey(node: PageTree.Node, index: number): string {
  if (node.type === "page") return node.url;
  if (node.type === "folder") return node.$id ?? `folder-${index}`;
  return `separator-${index}`;
}

function NavigationNode({
  node,
  pathname,
  onNavigate,
}: {
  node: PageTree.Node;
  pathname: string;
  onNavigate?: () => void;
}) {
  if (node.type === "separator") {
    return <NavigationSeparator>{node.name}</NavigationSeparator>;
  }

  if (node.type === "page") {
    return (
      <NavigationLink
        node={node}
        active={normalizePath(node.url) === pathname}
        onNavigate={onNavigate}
      />
    );
  }

  // Matches Better Auth docs-sidebar.tsx: folder without index renders as uppercase separator + nodes.
  return (
    <>
      <NavigationSeparator>{node.name}</NavigationSeparator>
      <NavigationNodes
        nodes={node.children}
        pathname={pathname}
        onNavigate={onNavigate}
      />
    </>
  );
}

function NavigationSeparator({ children }: { children?: ReactNode }) {
  return (
    <div className="docs-sb-sep" role="separator">
      <p className="docs-sb-sep-label">{children}</p>
      <div className="docs-sb-sep-line" />
    </div>
  );
}

function NavigationLink({
  node,
  active,
  onNavigate,
}: {
  node: PageTree.Item;
  active: boolean;
  onNavigate?: () => void;
}) {
  const slug = extractSlugFromUrl(node.url);
  const Icon = PAGE_ICONS[slug] ?? FileText;

  return (
    <a
      href={mainSiteHref(node.url)}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : undefined}
      className="docs-sb-item"
    >
      <span className="docs-sb-item-icon">
        <Icon size={14} strokeWidth={1.65} aria-hidden="true" />
      </span>
      <span className="docs-sb-item-text">{node.name}</span>
    </a>
  );
}

function SidebarFooter({ locale }: { locale: Locale }) {
  const isZh = locale === "zh-CN";

  return (
    <div className="docs-sb-footer">
      <a
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="docs-sb-footer-icon"
        aria-label="GitHub"
        title="GitHub"
      >
        <svg
          width="16"
          height="16"
          viewBox={`0 0 ${githubWidth} ${githubHeight}`}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={String(githubPath)} />
        </svg>
      </a>
      <a
        href={mainSiteHref(sitePaths(locale).extensions)}
        className="docs-sb-footer-ext"
      >
        <span>{isZh ? "扩展目录" : "Extensions"}</span>
      </a>
      <span className="docs-sb-footer-meta">GPL-3.0</span>
    </div>
  );
}
