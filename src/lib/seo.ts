import {
  docLocales,
  languages,
  locales,
  sourceLocale,
  localizedPath,
  alternates,
  type SiteLocale,
  type SitePage,
} from "./languages";
import { getMessages } from "./messages";
import { DISCORD_URL, REPO_URL, SITE_URL, X_HANDLE, X_URL } from "@/lib/content";
import { docOgImage, homeOgImage, OG_HEIGHT, OG_WIDTH, sectionOgImage } from "./og";

export const ASSETS_URL = (
  process.env.NEXT_PUBLIC_ASSETS_URL || "https://assets.plinthwrite.com"
).replace(/\/$/, "");

function alternateLocales(locale: SiteLocale, available: readonly SiteLocale[]) {
  return available.filter((id) => id !== locale).map((id) => languages[id].og);
}

export function buildMetadata(locale: SiteLocale) {
  const isZh = sourceLocale(locale) === "zh-CN";
  const { ui } = getMessages(locale);
  const original = locale === sourceLocale(locale);
  const pathname = SITE_URL + localizedPath(locale, "/");

  const title = !original
    ? "Plinth · " + ui.editor.replace(/[.。]$/, "")
    : isZh
      ? "Plinth · 实时排版的本地 Markdown 编辑器"
      : "Plinth · Local Markdown Editor for Mac, Windows and Linux";

  const description = !original
    ? ui.lead
    : isZh
      ? "用 Plinth 打开本地笔记，边写边看排版，随时切换 Markdown 源码。支持表格、LaTeX 公式和 Mermaid 流程图。可在线试写，桌面版支持 macOS、Windows 和 Linux。"
      : "Edit local Markdown files with live formatting, LaTeX equations and Mermaid diagrams. Try Plinth in your browser or download it for macOS, Windows or Linux.";

  const keywords = !original
    ? ["Plinth", "Markdown", "LaTeX", "Mermaid", ui.editor]
    : isZh
      ? [
          "Plinth",
          "Markdown 编辑器",
          "Rust 原生写作工具",
          "本地优先 Markdown",
          "所见即所得 Markdown",
          "WikiLinks 双链笔记",
          "CPU 光栅化",
          "中文排版",
        ]
      : [
          "Plinth",
          "Markdown editor",
          "Rust Markdown app",
          "local-first writing app",
          "WYSIWYG Markdown",
          "WikiLinks",
          "CPU rasterizer",
          "CJK typography",
        ];

  const ogImage = homeOgImage(locale);
  const ogImageAlt = !original
    ? "Plinth · " + getMessages(locale).scenes[0]
    : isZh
      ? "Plinth 工作区中的项目文件树和小隙的山间手记"
      : "Plinth’s file tree and Xi’s illustrated alpine journal";

  return {
    verification: {
      google: "TGCMbFhZOJ-6jm1Dm8ar0E-05ojcowXd7Ee0XgeKODM",
    },
    title,
    description,
    keywords,
    applicationName: "Plinth",
    authors: [{ name: "Loosand", url: X_URL }],
    creator: "Loosand",
    category: "productivity",
    alternates: {
      canonical: pathname,
      languages: alternates("/", SITE_URL),
    },
    openGraph: {
      type: "website",
      siteName: "Plinth",
      url: pathname,
      locale: languages[locale].og,
      alternateLocale: alternateLocales(locale, locales),
      title,
      description,
      images: [
        {
          url: ogImage,
          width: OG_WIDTH,
          height: OG_HEIGHT,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      creator: X_HANDLE,
      title,
      description,
    },
  };
}

export function buildJsonLd(locale: SiteLocale, questions: { question: string; answer: string }[]) {
  const isZh = sourceLocale(locale) === "zh-CN";
  const { ui } = getMessages(locale);
  const original = locale === sourceLocale(locale);
  const pageUrl = `${SITE_URL}${localizedPath(locale, "/")}`;
  const screenshotUrl = `${SITE_URL}/overview/${isZh ? "zh" : "en"}/journal.webp`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "Plinth",
        url: pageUrl,
        inLanguage: locale,
        applicationCategory: "ProductivityApplication",
        operatingSystem: "macOS, Linux, Windows",
        softwareRequirements:
          "macOS 11+, Linux (glibc 2.28+, x86_64 / ARM64), Windows 10+ (x86_64 / ARM64)",
        downloadUrl: `${SITE_URL}${localizedPath(locale, "/downloads")}`,
        sameAs: [X_URL, DISCORD_URL, REPO_URL],
        screenshot: screenshotUrl,
        description: !original
          ? ui.lead
          : isZh
            ? "Plinth 是一款本地 Markdown 编辑器，支持实时排版、全文搜索和分栏预览。"
            : "Plinth is a local Markdown editor with live formatting, full-text search and split views.",
      },
      {
        "@type": "WebSite",
        name: "Plinth",
        url: pageUrl,
        inLanguage: locale,
      },
      {
        "@type": "FAQPage",
        mainEntity: questions.map(({ question: name, answer: text }) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
}

/** Keep social previews and language links on the canonical domain of the page. */
export function pageMetadata(
  locale: SiteLocale,
  path: string,
  title: string,
  description: string,
  options?: { ogImage?: string; ogImageAlt?: string },
) {
  const base = buildMetadata(locale);
  const docs = path === "/docs" || path.startsWith("/docs/");
  const available = docs ? docLocales : locales;
  const url = SITE_URL + localizedPath(locale, path);
  const shareTitle = title + " · Plinth";
  return {
    ...base,
    title: shareTitle,
    description,
    alternates: {
      canonical: url,
      languages: alternates(path, SITE_URL, available),
    },
    openGraph: {
      ...base.openGraph,
      title: shareTitle,
      description,
      url,
      alternateLocale: alternateLocales(locale, available),
      images: [
        {
          url: options?.ogImage ?? base.openGraph.images[0].url,
          width: OG_WIDTH,
          height: OG_HEIGHT,
          alt: options?.ogImageAlt ?? base.openGraph.images[0].alt,
        },
      ],
    },
    twitter: { ...base.twitter, title: shareTitle, description },
  };
}

const originalCopy = {
  en: {
    extensions: [
      "Extensions & language packs",
      "Browse official language packs, themes, icon packs, writing snippets and tools for Plinth. Every package is SHA-256 verified and built with JSON and TOML—no Rust required.",
    ],
    downloads: [
      "Download & Releases for macOS, Windows & Linux",
      "Download Plinth for macOS, Windows or Linux, switch between Stable and Beta channels, browse release notes, and verify SHA-256 checksums.",
    ],
    privacy: [
      "Privacy & Local Storage",
      "See where Plinth stores settings, recovery copies and logs, when it goes online and how to turn off update checks and remote images.",
    ],
    docs: [
      "Documentation",
      "Official Plinth user guide covering installation, live Markdown formatting, workspaces, exports, themes, and keyboard shortcuts.",
    ],
  },
  "zh-CN": {
    extensions: [
      "扩展与语言包",
      "浏览 Plinth 官方语言包、主题、图标包、写作片段与工具扩展。所有扩展包均经 SHA-256 校验，只需 JSON 与 TOML 即可开发。",
    ],
    downloads: [
      "下载与更新日志 · macOS、Windows 和 Linux",
      "按系统和芯片下载 Plinth 安装包，切换稳定版与测试版通道，查看完整更新日志和 SHA-256 校验和。",
    ],
    privacy: [
      "隐私与本机存储",
      "查看 Plinth 保存设置、恢复副本和日志的位置，了解哪些操作需要联网，以及如何关闭自动更新检查和外链图片加载。",
    ],
    docs: [
      "使用文档",
      "Plinth 官方使用文档：安装上手、实时排版、Markdown 语法、工作区管理、导出、主题定制与快捷键指南。",
    ],
  },
} as const;

export function siteMetadata(locale: SiteLocale, section: SitePage) {
  if (section === "home") return buildMetadata(locale);
  if (section === "themes") {
    const { ui } = getMessages(locale);
    const title = ui.navigation.gallery + " · Plinth";
    return pageMetadata(locale, "/themes", title, ui.resourcesMenu.themesDesc, {
      ogImage: sectionOgImage(locale, section),
      ogImageAlt: title,
    });
  }
  if (locale === "en" || locale === "zh-CN") {
    const [title, description] = originalCopy[locale][section];
    return pageMetadata(locale, "/" + section, title, description, {
      ogImage: sectionOgImage(locale, section),
      ogImageAlt: `${title} · Plinth`,
    });
  }
  const { ui, privacy, extensionsPage } = getMessages(locale);
  const titles = {
    extensions: extensionsPage.eyebrow,
    downloads: ui.download,
    privacy: ui.privacy,
  };
  const descriptions = {
    extensions: extensionsPage.lead,
    downloads: ui.downloadInfo,
    privacy: privacy.lead,
  };
  return pageMetadata(locale, "/" + section, titles[section], descriptions[section], {
    ogImage: sectionOgImage(locale, section),
    ogImageAlt: `${titles[section]} · Plinth`,
  });
}

export function docMetadata(
  locale: (typeof docLocales)[number],
  path: string,
  title: string,
  description: string,
) {
  const slug = path === "/docs" ? [] : path.replace(/^\/docs\//, "").split("/").filter(Boolean);
  if (path === "/docs") {
    const [heading, summary] = originalCopy[locale].docs;
    return pageMetadata(locale, path, heading, summary, {
      ogImage: docOgImage(locale, slug),
      ogImageAlt: `${heading} · ${locale === "en" ? "Plinth Docs" : "Plinth 使用文档"}`,
    });
  }
  const fallback = locale === "en" ? "Plinth Documentation" : "Plinth 官方使用文档";
  return pageMetadata(locale, path, title, description || `${title} — ${fallback}`, {
    ogImage: docOgImage(locale, slug),
    ogImageAlt: `${title} · ${locale === "en" ? "Plinth Docs" : "Plinth 使用文档"}`,
  });
}

export function themeBuilderMetadata() {
  const title = "Theme Builder · Plinth";
  const description =
    "Design, preview, and export custom Plinth Markdown editor themes in your browser with live WASM rendering and 138 curated fonts.";
  const url = `${SITE_URL}/theme-builder`;
  const ogImage = sectionOgImage("en", "theme-builder");
  return {
    title,
    description,
    url,
    openGraph: {
      type: "website",
      siteName: "Plinth",
      url,
      locale: "en_US",
      title,
      description,
      images: [
        {
          url: ogImage,
          width: OG_WIDTH,
          height: OG_HEIGHT,
          alt: "Theme Builder for Plinth — Design, preview, and export custom themes",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      creator: X_HANDLE,
      title,
      description,
    },
  };
}
