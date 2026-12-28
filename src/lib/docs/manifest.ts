import type * as PageTree from "fumadocs-core/page-tree";
import type { Locale } from "@/lib/content";

export type DocVersion = "stable" | "beta";

export interface DocPageEntry {
  /** Path segments after `/docs` or `/zh/docs` (empty array for docs overview). */
  slug: string[];
  /** Path relative to `content/docs/<locale>/`. */
  sourcePath: string;
  /** Localized titles. */
  title: Record<Locale, string>;
  /** Optional legacy badge flag. */
  beta?: boolean;
}

export interface DocSubgroup {
  id: string;
  title: Record<Locale, string>;
  items: DocPageEntry[];
}

export interface DocSection {
  id: string;
  title: Record<Locale, string>;
  items: DocPageEntry[];
  subgroups?: DocSubgroup[];
}

export const DOCS_OVERVIEW: DocPageEntry = {
  slug: [],
  sourcePath: "index.md",
  title: {
    "zh-CN": "使用文档",
    en: "Documentation",
  },
};

export const DOCS_SECTIONS: DocSection[] = [
  {
    id: "getting-started",
    title: {
      "zh-CN": "快速开始",
      en: "Quick Start",
    },
    items: [
      {
        slug: ["getting-started", "quick-start"],
        sourcePath: "getting-started/quick-start.md",
        title: { "zh-CN": "快速上手", en: "Quick Start" },
      },
      {
        slug: ["getting-started", "install"],
        sourcePath: "getting-started/install.md",
        title: { "zh-CN": "安装与更新", en: "Installation & Updates" },
      },
      {
        slug: ["getting-started", "philosophy"],
        sourcePath: "getting-started/philosophy.md",
        title: { "zh-CN": "核心理念与文件安全", en: "Core Philosophy & File Safety" },
      },
      {
        slug: ["getting-started", "migrating"],
        sourcePath: "getting-started/migrating.md",
        title: { "zh-CN": "从 Obsidian 或 Typora 迁过来", en: "Migrating from Obsidian or Typora" },
      },
    ],
  },
  {
    id: "interface",
    title: {
      "zh-CN": "认识界面",
      en: "User Interface",
    },
    items: [
      {
        slug: ["interface", "window"],
        sourcePath: "interface/window.md",
        title: { "zh-CN": "窗口与顶栏", en: "Window & Title Bar" },
      },
      {
        slug: ["interface", "sidebar-and-outline"],
        sourcePath: "interface/sidebar-and-outline.md",
        title: { "zh-CN": "侧栏、文件树与大纲", en: "Sidebar, File Tree & Outline" },
      },
      {
        slug: ["interface", "tabs-and-splits"],
        sourcePath: "interface/tabs-and-splits.md",
        title: { "zh-CN": "标签页与分屏视图", en: "Tabs & Split View" },
      },
      {
        slug: ["interface", "command-palette"],
        sourcePath: "interface/command-palette.md",
        title: { "zh-CN": "命令面板与快速打开", en: "Command Palette & Open Quickly" },
      },
      {
        slug: ["interface", "status-bar"],
        sourcePath: "interface/status-bar.md",
        title: { "zh-CN": "状态栏与字数统计", en: "Status Bar & Word Count" },
      },
    ],
  },
  {
    id: "writing",
    title: {
      "zh-CN": "写作与排版",
      en: "Writing",
    },
    items: [
      {
        slug: ["writing", "live-preview"],
        sourcePath: "writing/live-preview.md",
        title: { "zh-CN": "实时排版与源码模式", en: "Live Preview & Source Mode" },
      },
      {
        slug: ["writing", "markdown"],
        sourcePath: "writing/markdown.md",
        title: { "zh-CN": "Markdown 语法指南", en: "Markdown Guide" },
      },
      {
        slug: ["writing", "editing-and-toolbar"],
        sourcePath: "writing/editing-and-toolbar.md",
        title: { "zh-CN": "块编辑与浮动工具栏", en: "Block Editing & Toolbar" },
      },
      {
        slug: ["writing", "slash-commands"],
        sourcePath: "writing/slash-commands.md",
        title: { "zh-CN": "斜杠命令", en: "Slash Commands" },
      },
      {
        slug: ["writing", "writing-modes"],
        sourcePath: "writing/writing-modes.md",
        title: { "zh-CN": "专注与打字机模式", en: "Focus & Typewriter Modes" },
      },
      {
        slug: ["writing", "tables"],
        sourcePath: "writing/tables.md",
        title: { "zh-CN": "表格编辑与宽表格", en: "Tables" },
      },
      {
        slug: ["writing", "links"],
        sourcePath: "writing/links.md",
        title: { "zh-CN": "链接与双链", en: "Links & WikiLinks" },
      },
      {
        slug: ["writing", "images"],
        sourcePath: "writing/images.md",
        title: { "zh-CN": "图片与附件", en: "Images & Attachments" },
      },
      {
        slug: ["writing", "math"],
        sourcePath: "writing/math.md",
        title: { "zh-CN": "数学公式", en: "Math" },
      },
      {
        slug: ["writing", "diagrams-and-code"],
        sourcePath: "writing/diagrams-and-code.md",
        title: { "zh-CN": "Mermaid 图表与代码块", en: "Diagrams & Code Blocks" },
      },
      {
        slug: ["writing", "front-matter"],
        sourcePath: "writing/front-matter.md",
        title: { "zh-CN": "YAML 笔记属性", en: "Front Matter" },
      },
      {
        slug: ["writing", "cjk-and-spellcheck"],
        sourcePath: "writing/cjk-and-spellcheck.md",
        title: { "zh-CN": "中文排版、智能标点与拼写检查", en: "CJK Typography, Smart Punctuation & Spellcheck" },
      },
    ],
  },
  {
    id: "workspace",
    title: {
      "zh-CN": "文件与工作区",
      en: "Files & Workspaces",
    },
    items: [
      {
        slug: ["workspace", "folders-and-files"],
        sourcePath: "workspace/folders-and-files.md",
        title: { "zh-CN": "工作区与文件管理", en: "Workspaces & Files" },
      },
      {
        slug: ["workspace", "search-and-replace"],
        sourcePath: "workspace/search-and-replace.md",
        title: { "zh-CN": "查找与全文替换", en: "Search & Replace" },
      },
      {
        slug: ["workspace", "file-previews"],
        sourcePath: "workspace/file-previews.md",
        title: { "zh-CN": "参考资料与多格式预览", en: "File Previews" },
      },
      {
        slug: ["workspace", "autosave-and-conflicts"],
        sourcePath: "workspace/autosave-and-conflicts.md",
        title: { "zh-CN": "自动保存、恢复与外部冲突", en: "Auto Save, Recovery & Conflicts" },
      },
      {
        slug: ["workspace", "data-and-backups"],
        sourcePath: "workspace/data-and-backups.md",
        title: { "zh-CN": "笔记、设置与备份在哪里？", en: "Where are my notes, settings and backups?" },
      },
      {
        slug: ["workspace", "export-and-sync"],
        sourcePath: "workspace/export-and-sync.md",
        title: { "zh-CN": "导出与云盘 / Git 协同", en: "Export, Cloud Drives & Git" },
      },
    ],
  },
  {
    id: "customization",
    title: {
      "zh-CN": "个性化与设置",
      en: "Customization",
    },
    items: [
      {
        slug: ["customization", "settings-and-config"],
        sourcePath: "customization/settings-and-config.md",
        title: { "zh-CN": "设置总览与配置文件", en: "Settings & Config Files" },
      },
      {
        slug: ["customization", "themes-and-typography"],
        sourcePath: "customization/themes-and-typography.md",
        title: { "zh-CN": "外观、主题与字体排版", en: "Themes & Typography" },
      },
      {
        slug: ["customization", "shortcuts"],
        sourcePath: "customization/shortcuts.md",
        title: { "zh-CN": "快捷键与键位方案", en: "Keyboard Shortcuts" },
      },
      {
        slug: ["customization", "extensions"],
        sourcePath: "customization/extensions.md",
        title: { "zh-CN": "扩展商店与语言包", en: "Extensions & Language Packs" },
      },
    ],
  },
  {
    id: "guides",
    title: {
      "zh-CN": "实用指南",
      en: "How-Tos",
    },
    items: [
      {
        slug: ["guides", "copy-and-paste"],
        sourcePath: "guides/copy-and-paste.md",
        title: { "zh-CN": "复制与粘贴", en: "Copy & Paste" },
      },
      {
        slug: ["guides", "command-line"],
        sourcePath: "guides/command-line.md",
        title: { "zh-CN": "命令行与 URI 协议", en: "Command Line & URIs" },
      },
      {
        slug: ["guides", "terminal-and-ai"],
        sourcePath: "guides/terminal-and-ai.md",
        title: { "zh-CN": "内置终端与外部 AI 协同", en: "Terminal & AI Assistants" },
      },
      {
        slug: ["guides", "troubleshooting"],
        sourcePath: "guides/troubleshooting.md",
        title: { "zh-CN": "常见问题排查", en: "Troubleshooting" },
      },
    ],
  },
  {
    id: "developers",
    title: {
      "zh-CN": "扩展与开发者",
      en: "Extensions & Developers",
    },
    items: [
      {
        slug: ["developers", "overview"],
        sourcePath: "developers/overview.md",
        title: { "zh-CN": "扩展总览", en: "Overview" },
      },
      {
        slug: ["developers", "quick-start"],
        sourcePath: "developers/quick-start.md",
        title: { "zh-CN": "快速上手：开发第一个扩展", en: "Build Your First Extension" },
      },
      {
        slug: ["developers", "manifest"],
        sourcePath: "developers/manifest.md",
        title: { "zh-CN": "清单规范（plugin.json）", en: "Manifest Reference" },
      },
      {
        slug: ["developers", "custom-themes"],
        sourcePath: "developers/custom-themes.md",
        title: { "zh-CN": "编写配色与排版主题（theme.toml）", en: "Writing Themes" },
      },
      {
        slug: ["developers", "theme-tokens"],
        sourcePath: "developers/theme-tokens.md",
        title: { "zh-CN": "主题清单与配色 Token 速查（theme.toml）", en: "Theme Tokens Reference" },
      },
      {
        slug: ["developers", "permissions-and-security"],
        sourcePath: "developers/permissions-and-security.md",
        title: { "zh-CN": "安全与纯资源模型", en: "Security & Resource Model" },
      },
      {
        slug: ["developers", "publishing"],
        sourcePath: "developers/publishing.md",
        title: { "zh-CN": "校验、打包与上架商店", en: "Validation & Publishing" },
      },
      {
        slug: ["developers", "maintenance"],
        sourcePath: "developers/maintenance.md",
        title: { "zh-CN": "版本维护与官方发布手册", en: "Maintenance & Releases" },
      },
      {
        slug: ["developers", "contributing"],
        sourcePath: "developers/contributing.md",
        title: { "zh-CN": "开源贡献与源码构建", en: "Contributing & Building" },
      },
    ],
    subgroups: [
      {
        id: "contributes",
        title: {
          "zh-CN": "贡献点",
          en: "Contribution Points",
        },
        items: [
          {
            slug: ["developers", "contributes", "templates"],
            sourcePath: "developers/contributes/templates.md",
            title: { "zh-CN": "写作模板与右侧栏", en: "Writing Templates & Right Sidebar" },
          },
          {
            slug: ["developers", "contributes", "icon-themes"],
            sourcePath: "developers/contributes/icon-themes.md",
            title: { "zh-CN": "文件图标主题（iconThemes）", en: "Icon Themes" },
          },
          {
            slug: ["developers", "contributes", "language-packs"],
            sourcePath: "developers/contributes/language-packs.md",
            title: { "zh-CN": "界面语言包（localizations）", en: "Language Packs" },
          },
          {
            slug: ["developers", "contributes", "themes"],
            sourcePath: "developers/contributes/themes.md",
            title: { "zh-CN": "主题扩展（themes）", en: "Theme Extensions" },
          },
        ],
      },
    ],
  },
];

export const BETA_DOCS_SECTIONS: DocSection[] = DOCS_SECTIONS;

export function getSectionItems(section: DocSection): DocPageEntry[] {
  return [
    ...section.items,
    ...(section.subgroups?.flatMap((group) => group.items) ?? []),
  ];
}

function buildLookup(sections: DocSection[]) {
  const allEntries: DocPageEntry[] = [DOCS_OVERVIEW, ...sections.flatMap(getSectionItems)];
  const bySlug = new Map<
    string,
    { entry: DocPageEntry; section: DocSection | null; subgroup: DocSubgroup | null }
  >();
  const bySourcePath = new Map<string, DocPageEntry>();

  bySlug.set("", { entry: DOCS_OVERVIEW, section: null, subgroup: null });
  bySourcePath.set(DOCS_OVERVIEW.sourcePath, DOCS_OVERVIEW);

  for (const section of sections) {
    for (const item of section.items) {
      bySlug.set(item.slug.join("/"), { entry: item, section, subgroup: null });
      bySourcePath.set(item.sourcePath, item);
    }
    for (const subgroup of section.subgroups ?? []) {
      for (const item of subgroup.items) {
        bySlug.set(item.slug.join("/"), { entry: item, section, subgroup });
        bySourcePath.set(item.sourcePath, item);
      }
    }
  }

  return { allEntries, bySlug, bySourcePath };
}

const LOOKUP = buildLookup(DOCS_SECTIONS);

export const ALL_DOC_ENTRIES: DocPageEntry[] = LOOKUP.allEntries;

export function getDocsSections(_version: DocVersion = "stable"): DocSection[] {
  return DOCS_SECTIONS;
}

export function getAllDocEntries(_version: DocVersion = "stable"): DocPageEntry[] {
  return LOOKUP.allEntries;
}

export function parseDocsRouteSlug(rawSlug: string[]): {
  version: DocVersion;
  docSlug: string[];
} {
  return { version: "stable", docSlug: rawSlug };
}

export function getDocBySlug(
  slug: string[] = [],
  _version: DocVersion = "stable",
): {
  entry: DocPageEntry;
  section: DocSection | null;
  subgroup: DocSubgroup | null;
} | null {
  return LOOKUP.bySlug.get(slug.join("/")) ?? null;
}

export function getDocHref(
  locale: Locale,
  slug: string[] = [],
  _version: DocVersion = "stable",
): string {
  const base = locale === "zh-CN" ? "/zh/docs" : "/docs";
  return slug.length === 0 ? base : `${base}/${slug.join("/")}`;
}

export function getAllDocSlugs(_version: DocVersion = "stable"): string[][] {
  return DOCS_SECTIONS.flatMap((section) => getSectionItems(section).map((item) => item.slug));
}

export function getPrevNextDocs(
  slug: string[] = [],
  _version: DocVersion = "stable",
): {
  prev: DocPageEntry | null;
  next: DocPageEntry | null;
} {
  const allEntries = LOOKUP.allEntries;
  const key = slug.join("/");
  const index = allEntries.findIndex((entry) => entry.slug.join("/") === key);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? allEntries[index - 1] : null,
    next: index + 1 < allEntries.length ? allEntries[index + 1] : null,
  };
}

function normalizePosixPath(parts: string[]): string {
  const stack: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return stack.join("/");
}

export function resolveRelativeDocHref(
  currentSourcePath: string,
  href: string,
  locale: Locale,
  _version: DocVersion = "stable",
): string | null {
  const [rawPath, hash] = href.split("#");
  if (!rawPath.endsWith(".md")) return null;

  let decodedPath = rawPath;
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch {
    // Keep raw path if URI decoding fails.
  }

  const currentDir = currentSourcePath.includes("/")
    ? currentSourcePath.slice(0, currentSourcePath.lastIndexOf("/"))
    : "";
  const combined = currentDir ? `${currentDir}/${decodedPath}` : decodedPath;
  const resolvedSourcePath = normalizePosixPath(combined.split("/"));

  const target = LOOKUP.bySourcePath.get(resolvedSourcePath);
  if (!target) return null;

  const baseHref = getDocHref(locale, target.slug, "stable");
  return hash ? `${baseHref}#${hash}` : baseHref;
}

export function getDocsPageTree(
  locale: Locale,
  _version: DocVersion = "stable",
): PageTree.Root {
  const children: PageTree.Node[] = [];

  for (const section of DOCS_SECTIONS) {
    if (section.id === "developers") {
      children.push({ type: "separator", name: "" });
    }
    const folderChildren: PageTree.Node[] = [
      ...section.items.map((item): PageTree.Item => ({
        type: "page",
        name: item.title[locale],
        url: getDocHref(locale, item.slug, "stable"),
      })),
      ...(section.subgroups?.map((subgroup): PageTree.Folder => ({
        type: "folder",
        name: subgroup.title[locale],
        defaultOpen: false,
        children: subgroup.items.map((item): PageTree.Item => ({
          type: "page",
          name: item.title[locale],
          url: getDocHref(locale, item.slug, "stable"),
        })),
      })) ?? []),
    ];
    children.push({
      type: "folder",
      name: section.title[locale],
      defaultOpen: false,
      children: folderChildren,
    });
  }

  return {
    name: locale === "zh-CN" ? "Plinth 使用文档" : "Plinth Docs",
    children,
  };
}
