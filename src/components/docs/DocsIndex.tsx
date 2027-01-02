import { DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { ArrowUpRight } from "lucide-react";
import { useId } from "react";
import { mainSiteHref, type Locale } from "@/lib/content";
import type { RenderedDoc } from "@/lib/docs/loader";
import { getDocHref, getDocsSections } from "@/lib/docs/manifest";

const topics = [
  [
    "写下第一篇笔记",
    "新建文件、链接另一篇笔记，再找到保存的位置",
    "Write your first note",
    "Save a file, link another note and find both on disk",
    "getting-started/quick-start",
    [
      [7, 1],
      [9, 2],
      [8, 4],
      [10, 3],
      [7, 5],
    ],
  ],
  [
    "打开已有笔记库",
    "用 Obsidian 或 Typora 的笔记试读链接和图片",
    "Open an existing folder",
    "Check links and images from Obsidian or Typora",
    "getting-started/migrating",
    [
      [8, 2],
      [10, 1],
      [7, 3],
      [9, 4],
      [8, 5],
    ],
  ],
  [
    "笔记和设置存在哪里？",
    "查找工作区、配置文件和附件，准备换机备份",
    "Where are my files?",
    "Locate workspaces, settings and attachments before a move",
    "workspace/data-and-backups",
    [
      [7, 2],
      [8, 1],
      [10, 4],
      [9, 2],
      [7, 4],
    ],
  ],
  [
    "找回草稿或旧版本",
    "误点了「不保存」、覆盖了原文，或遇到同步冲突",
    "Recover your writing",
    "Find discarded drafts, earlier versions and conflicting edits",
    "workspace/autosave-and-conflicts",
    [
      [8, 1],
      [10, 2],
      [7, 4],
      [9, 5],
      [8, 3],
    ],
  ],
  [
    "查 Markdown 写法",
    "从标题和任务列表到表格、公式和代码块",
    "Look up Markdown",
    "Find examples of tasks, tables, math and code blocks",
    "writing/markdown",
    [
      [9, 1],
      [7, 2],
      [8, 4],
      [10, 3],
      [8, 5],
    ],
  ],
  [
    "导出与同步",
    "分享 PDF 或 HTML，在设备之间同步笔记",
    "Export and sync",
    "Share a PDF or HTML file, or sync notes across devices",
    "workspace/export-and-sync",
    [
      [7, 1],
      [9, 3],
      [10, 2],
      [8, 4],
      [7, 5],
    ],
  ],
] as const;

function GridPattern({
  width,
  height,
  x,
  y,
  squares,
}: {
  width: number;
  height: number;
  x: number;
  y: number;
  squares: ReadonlyArray<readonly [number, number]>;
}) {
  const patternId = useId();

  return (
    <svg aria-hidden="true" className="docs-feature-svg">
      <defs>
        <pattern
          id={patternId}
          width={width}
          height={height}
          patternUnits="userSpaceOnUse"
          x={x}
          y={y}
        >
          <path d={`M.5 ${height}V.5H${width}`} fill="none" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${patternId})`} />
      <svg x={x} y={y} className="overflow-visible">
        {squares.map(([sx, sy], idx) => (
          <rect
            strokeWidth={0}
            key={`${sx}-${sy}-${idx}`}
            width={width + 1}
            height={height + 1}
            x={sx * width}
            y={sy * height}
          />
        ))}
      </svg>
    </svg>
  );
}

function FeatureGrid({
  squares,
  size = 20,
}: {
  squares: ReadonlyArray<readonly [number, number]>;
  size?: number;
}) {
  return (
    <div className="docs-feature-grid-bg" aria-hidden="true">
      <div className="docs-feature-grid-radial">
        <GridPattern width={size} height={size} x={-12} y={4} squares={squares} />
      </div>
    </div>
  );
}

export function DocsIndex({ doc, locale }: { doc: Pick<RenderedDoc, "toc">; locale: Locale }) {
  const zh = locale === "zh-CN";
  const cleanedToc = doc.toc.map((item) => ({
    ...item,
    title:
      typeof item.title === "string"
        ? item.title.replace(/^\d{2}\s*·\s*/, "")
        : item.title,
  }));
  const headings = cleanedToc.filter((item) => item.depth === 3);
  const top = cleanedToc.filter((item) => item.depth === 2);
  const sections = getDocsSections("stable");

  return (
    <DocsPage
      toc={cleanedToc}
      breadcrumb={{ enabled: false }}
      tableOfContent={{ style: "clerk" }}
    >
      <div className="manual">
        <DocsTitle>{zh ? "使用文档" : "Documentation"}</DocsTitle>
        <p>
          {zh
            ? "第一次使用，可以从一篇笔记开始。已有 Markdown 文件夹，直接打开就能读写。下方完整目录还包括快捷键、排版设置和扩展开发。"
            : "Start with a new note or open a folder of Markdown files you already have. Browse all guides below for shortcuts, typography and extension development."}
        </p>

        <div
          className="docs-feature-grid"
          id={top.length > 1 ? top[0].url.slice(1) : undefined}
        >
          {topics.map(([zhTitle, zhDesc, enTitle, enDesc, slug, squares], idx) => (
            <a
              key={slug}
              href={mainSiteHref(getDocHref(locale, slug.split("/"), "stable"))}
              className="docs-feature-card"
            >
              <FeatureGrid size={18 + (idx % 3) * 4} squares={squares} />
              <div className="docs-feature-card-top">
                <p className="docs-feature-card-title">{zh ? zhTitle : enTitle}</p>
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="docs-feature-card-arrow"
                />
              </div>
              <p className="docs-feature-card-desc">{zh ? zhDesc : enDesc}</p>
            </a>
          ))}
        </div>

        <h2 id={top.at(-1)?.url.slice(1)}>{zh ? "完整目录" : "All guides"}</h2>
        {sections.map((section, i) => (
          <div
            key={section.id}
            className={
              section.id === "developers"
                ? "manual-section manual-section-dev"
                : "manual-section"
            }
          >
            <h3 id={headings[i]?.url.slice(1) ?? section.id}>{section.title[locale]}</h3>
            <div>
              <ul>
                {section.items.map((item) => (
                  <li key={item.sourcePath}>
                    <a href={mainSiteHref(getDocHref(locale, item.slug, "stable"))}>
                      {item.title[locale]}
                    </a>
                  </li>
                ))}
              </ul>
              {section.subgroups?.map((subgroup) => (
                <div key={subgroup.id} className="manual-subgroup">
                  <h4>{subgroup.title[locale]}</h4>
                  <ul>
                    {subgroup.items.map((item) => (
                      <li key={item.sourcePath}>
                        <a href={mainSiteHref(getDocHref(locale, item.slug, "stable"))}>
                          {item.title[locale]}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DocsPage>
  );
}
