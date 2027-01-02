"use client";

import type { Translations } from "fumadocs-ui/i18n";
import { RootProvider } from "fumadocs-ui/provider/astro";
import type { ComponentProps, ReactNode } from "react";
import { DocsSearchDialog } from "@/components/docs/DocsSearchDialog";
import { mainSiteHref, type Locale } from "@/lib/content";

const ZH_TRANSLATIONS: Partial<Translations> = {
  displayName: "简体中文",
  "Search(search trigger)": "搜索文档…",
  "Open Search(search trigger)(aria-label)": "打开搜索",
  "Search(search dialog)": "搜索文档标题、章节或正文…",
  "Close Search(search dialog)(aria-label)": "关闭搜索",
  "No results found(search dialog)": "没有找到匹配的文档内容",
  "Search failed(search dialog)": "搜索请求失败",
  "On this page(table of contents)": "本页目录",
  "No Headings(table of contents)": "本页暂无小节标题",
  "Table of Contents(inline table of contents)": "本页目录",
  "Previous Page(pagination)": "上一篇",
  "Next Page(pagination)": "下一篇",
  "Last updated on(page footer)": "最后更新于",
  "Choose a language(language switcher)": "切换语言",
  "Show Sidebar(sidebar)": "展开侧栏",
  "Hide Sidebar(sidebar)": "收起侧栏",
  "Open Sidebar(sidebar)(aria-label)": "打开目录侧栏",
  "Close Sidebar(sidebar)(aria-label)": "关闭目录侧栏",
  "Collapse Sidebar(sidebar)(aria-label)": "收起目录侧栏",
  "Edit on GitHub(edit page)": "在 GitHub 上反馈",
  "Copy Anchor Link(heading anchor)(aria-label)": "复制标题链接",
  "Copied Anchor Link(heading anchor)(aria-label)": "已复制标题链接",
  "Copy Text(code block)(aria-label)": "复制代码",
  "Copied Text(code block)(aria-label)": "已复制",
};

const EN_TRANSLATIONS: Partial<Translations> = {
  displayName: "English",
  "Search(search trigger)": "Search docs…",
  "Search(search dialog)": "Search pages, headings, or keywords…",
  "On this page(table of contents)": "On this page",
  "Previous Page(pagination)": "Previous",
  "Next Page(pagination)": "Next",
};

// Keep Fumadocs' tree paths relative for active-page matching and local anchors.
function DocLink({ href, ...props }: ComponentProps<"a">) {
  return <a {...props} href={href?.startsWith("/") ? mainSiteHref(href) : href} />;
}

export function DocsProvider({
  locale,
  pathname,
  children,
}: {
  locale: Locale;
  pathname: string;
  children: ReactNode;
}) {
  const isZh = locale === "zh-CN";

  return (
    <RootProvider
      pathname={pathname}
      components={{ Link: DocLink }}
      theme={{ enabled: false }}
      i18n={{
        locale,
        translations: isZh ? ZH_TRANSLATIONS : EN_TRANSLATIONS,
      }}
      search={{
        SearchDialog: DocsSearchDialog,
      }}
    >
      {children}
    </RootProvider>
  );
}
