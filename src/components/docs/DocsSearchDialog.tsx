"use client";

import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogListItem,
  SearchDialogOverlay,
  type SearchItemType,
} from "fumadocs-ui/components/dialog/search";
import type { SharedProps } from "fumadocs-ui/contexts/search";
import { ChevronRight, FileText, Hash, TextSearch } from "lucide-react";
import { usePathname } from "fumadocs-core/framework";
import { useEffect, useMemo, useState } from "react";
import { mainSiteHref } from "@/lib/content";
import type { SearchableDocChunk } from "@/lib/docs/loader";

let cachedIndex: SearchableDocChunk[] | null = null;
let inflightIndex: Promise<SearchableDocChunk[]> | null = null;

async function fetchSearchIndex(): Promise<SearchableDocChunk[]> {
  if (cachedIndex) return cachedIndex;
  if (!inflightIndex) {
    inflightIndex = fetch("/api/search-index.json")
      .then(async (res) => {
        if (!res.ok) throw new Error(`Search index HTTP ${res.status}`);
        const data = (await res.json()) as SearchableDocChunk[];
        cachedIndex = data;
        return data;
      })
      .catch((err) => {
        inflightIndex = null;
        throw err;
      });
  }
  return inflightIndex;
}

const DEFAULT_ITEMS_ZH: SearchItemType[] = [
  {
    id: "def:quick-start",
    type: "page",
    url: mainSiteHref("/zh/docs/getting-started/quick-start"),
    content: "快速上手",
    breadcrumbs: ["快速开始"],
  },
  {
    id: "def:migrating",
    type: "page",
    url: mainSiteHref("/zh/docs/getting-started/migrating"),
    content: "从 Obsidian 或 Typora 迁过来",
    breadcrumbs: ["快速开始"],
  },
  {
    id: "def:cjk",
    type: "page",
    url: mainSiteHref("/zh/docs/writing/cjk-and-spellcheck"),
    content: "中文排版、智能标点与拼写检查",
    breadcrumbs: ["写作与排版"],
  },
  {
    id: "def:data",
    type: "page",
    url: mainSiteHref("/zh/docs/workspace/data-and-backups"),
    content: "数据存储、备份策略与支持格式",
    breadcrumbs: ["文件与工作区"],
  },
  {
    id: "def:shortcuts",
    type: "page",
    url: mainSiteHref("/zh/docs/customization/shortcuts"),
    content: "快捷键与键位方案",
    breadcrumbs: ["个性化与设置"],
  },
  {
    id: "def:theme-tokens",
    type: "page",
    url: mainSiteHref("/zh/docs/developers/theme-tokens"),
    content: "主题清单与配色 Token 速查（theme.toml）",
    breadcrumbs: ["扩展与开发者"],
  },
];

const DEFAULT_ITEMS_EN: SearchItemType[] = [
  {
    id: "def:quick-start",
    type: "page",
    url: mainSiteHref("/docs/getting-started/quick-start"),
    content: "Quick Start",
    breadcrumbs: ["Quick Start"],
  },
  {
    id: "def:migrating",
    type: "page",
    url: mainSiteHref("/docs/getting-started/migrating"),
    content: "Migrating from Obsidian or Typora",
    breadcrumbs: ["Quick Start"],
  },
  {
    id: "def:cjk",
    type: "page",
    url: mainSiteHref("/docs/writing/cjk-and-spellcheck"),
    content: "CJK Typography, Smart Punctuation & Spellcheck",
    breadcrumbs: ["Writing"],
  },
  {
    id: "def:data",
    type: "page",
    url: mainSiteHref("/docs/workspace/data-and-backups"),
    content: "Data Storage, Backups & File Formats",
    breadcrumbs: ["Files & Workspaces"],
  },
  {
    id: "def:shortcuts",
    type: "page",
    url: mainSiteHref("/docs/customization/shortcuts"),
    content: "Keyboard Shortcuts",
    breadcrumbs: ["Customization"],
  },
  {
    id: "def:theme-tokens",
    type: "page",
    url: mainSiteHref("/docs/developers/theme-tokens"),
    content: "Theme Tokens Reference",
    breadcrumbs: ["Extensions & Developers"],
  },
];

function makeSnippet(text: string, query: string): string {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(query);
  if (idx === -1) return text.slice(0, 96);
  const start = Math.max(0, idx - 24);
  const end = Math.min(text.length, idx + query.length + 56);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < text.length ? "…" : "";
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

export function DocsSearchDialog({ open, onOpenChange }: SharedProps) {
  const pathname = usePathname() || "/zh/docs";
  const isZh = pathname.startsWith("/zh");
  const locale = isZh ? "zh-CN" : "en";

  const [query, setQuery] = useState("");
  const [chunks, setChunks] = useState<SearchableDocChunk[] | null>(cachedIndex);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | undefined>(undefined);

  useEffect(() => {
    if (!open || cachedIndex) return;
    let active = true;
    setIsLoading(true);
    setError(undefined);
    fetchSearchIndex()
      .then((data) => {
        if (!active) return;
        setChunks(data);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err : new Error("Failed to load search index"));
        setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open]);

  const results = useMemo<SearchItemType[] | null>(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return null;
    if (!chunks) return [];

    const scored: { score: number; item: SearchItemType }[] = [];
    const seenUrls = new Set<string>();

    for (const doc of chunks) {
      if (doc.locale !== locale) continue;

      const titleLower = doc.title.toLowerCase();
      const sectionLower = doc.sectionTitle.toLowerCase();

      if (titleLower.includes(trimmed) || sectionLower.includes(trimmed)) {
        const exactBonus = titleLower === trimmed ? 40 : titleLower.startsWith(trimmed) ? 20 : 0;
        const score = (titleLower.includes(trimmed) ? 100 : 45) + exactBonus;
        seenUrls.add(doc.url);
        scored.push({
          score,
          item: {
            id: `p:${doc.id}`,
            type: "page",
            url: doc.url,
            content: doc.title,
            breadcrumbs: [doc.sectionTitle],
          },
        });
      }

      let headingHits = 0;
      for (const h of doc.headings) {
        if (headingHits >= 2) break;
        if (h.text.toLowerCase().includes(trimmed)) {
          headingHits += 1;
          const url = `${doc.url}#${h.id}`;
          if (seenUrls.has(url)) continue;
          seenUrls.add(url);
          scored.push({
            score: 75,
            item: {
              id: `h:${doc.id}:${h.id}`,
              type: "heading",
              url,
              content: h.text,
              breadcrumbs: [doc.sectionTitle, doc.title],
            },
          });
        }
      }

      let textHits = 0;
      for (const p of doc.paragraphs) {
        if (textHits >= 1) break;
        if (p.toLowerCase().includes(trimmed)) {
          textHits += 1;
          scored.push({
            score: 40,
            item: {
              id: `t:${doc.id}:${textHits}`,
              type: "text",
              url: doc.url,
              content: makeSnippet(p, trimmed),
              breadcrumbs: [doc.sectionTitle, doc.title],
            },
          });
        }
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 24).map((entry) => entry.item);
  }, [chunks, locale, query]);

  const defaultItems = isZh ? DEFAULT_ITEMS_ZH : DEFAULT_ITEMS_EN;

  return (
    <SearchDialog
      open={open}
      onOpenChange={onOpenChange}
      search={query}
      onSearchChange={setQuery}
      isLoading={isLoading}
      error={error}
    >
      <SearchDialogOverlay />
      <SearchDialogContent className="docs-search-dialog">
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput
            placeholder={
              isZh ? "搜索文档标题、章节或关键词…" : "Search pages, headings, or keywords…"
            }
          />
          <SearchDialogClose>ESC</SearchDialogClose>
        </SearchDialogHeader>
        <SearchDialogList
          items={results ?? defaultItems}
          defaultItems={defaultItems}
          Item={({ item, onClick }) => {
            if (item.type === "action") {
              return (
                <SearchDialogListItem item={item} onClick={onClick} className="docs-search-item" />
              );
            }
            const Icon =
              item.type === "heading" ? Hash : item.type === "text" ? TextSearch : FileText;
            const crumbs = item.breadcrumbs?.filter(Boolean) ?? [];
            return (
              <SearchDialogListItem item={item} onClick={onClick} className="docs-search-item">
                <div className="docs-search-item-inner">
                  <Icon size={14} className="docs-search-item-icon" aria-hidden="true" />
                  <div className="docs-search-item-body">
                    {crumbs.length > 0 ? (
                      <div className="docs-search-item-crumbs">
                        {crumbs.map((crumb, i) => (
                          <span key={i} className="docs-search-item-crumb">
                            {i > 0 ? <ChevronRight size={11} aria-hidden="true" /> : null}
                            <span>{crumb}</span>
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <div className="docs-search-item-title">{item.content}</div>
                  </div>
                </div>
              </SearchDialogListItem>
            );
          }}
        />
        <SearchDialogFooter className="docs-search-footer">
          <span>{isZh ? "↑↓ 选择 · ↵ 打开 · ESC 关闭" : "↑↓ Navigate · ↵ Open · ESC Close"}</span>
        </SearchDialogFooter>
      </SearchDialogContent>
    </SearchDialog>
  );
}
