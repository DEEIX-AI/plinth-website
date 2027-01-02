import fs from "node:fs";
import path from "node:path";
import type { TOCItemType } from "fumadocs-core/toc";
import { Marked, type Tokens } from "marked";
import { createHighlighter, type Highlighter } from "shiki";
import { mainSiteHref, type Locale } from "@/lib/content";
import {
  getAllDocEntries,
  getDocBySlug,
  getDocHref,
  getDocsSections,
  resolveRelativeDocHref,
  type DocVersion,
} from "./manifest";

export interface RenderedDoc {
  slug: string[];
  version: DocVersion;
  href: string;
  title: string;
  sectionTitle: string | null;
  subgroupTitle: string | null;
  beta: boolean;
  isFallbackLocale: boolean;
  description: string;
  toc: TOCItemType[];
  html: string;
  rawMarkdown: string;
}

export interface SearchableDocChunk {
  id: string;
  url: string;
  locale: Locale;
  version: DocVersion;
  title: string;
  sectionTitle: string;
  headings: { id: string; text: string }[];
  paragraphs: string[];
}

const CONTENT_DOCS_ROOT = path.join(process.cwd(), "content", "docs");
const CONTENT_DOCS_BETA_ROOT = path.join(process.cwd(), "content", "docs-beta");

const SHIKI_LANGS = [
  "bash",
  "json",
  "markdown",
  "powershell",
  "toml",
  "yaml",
  "text",
] as const;

const LANG_ALIASES: Record<string, (typeof SHIKI_LANGS)[number]> = {
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  pwsh: "powershell",
  md: "markdown",
  yml: "yaml",
  txt: "text",
  plaintext: "text",
};

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["github-light", "github-dark"],
      langs: [...SHIKI_LANGS],
    });
  }
  return highlighterPromise;
}

const CALLOUT_LABELS: Record<Locale, Record<string, string>> = {
  "zh-CN": {
    NOTE: "说明",
    TIP: "提示",
    IMPORTANT: "重要",
    WARNING: "注意",
    CAUTION: "警告",
  },
  en: {
    NOTE: "Note",
    TIP: "Tip",
    IMPORTANT: "Important",
    WARNING: "Warning",
    CAUTION: "Caution",
  },
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripMarkdownInline(raw: string): string {
  return raw
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function stripFrontmatter(source: string): string {
  const normalized = source.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return normalized;
  const endIndex = normalized.indexOf("\n---\n", 4);
  if (endIndex === -1) return normalized;
  return normalized.slice(endIndex + 5).replace(/^\n+/, "");
}

function preprocessNestedFences(source: string): string {
  return source.replace(
    /^```markdown\n(```mermaid\n[\s\S]*?\n```)\n```$/gm,
    "````markdown\n$1\n````",
  );
}

function extractLeadingH1(source: string): { h1: string | null; body: string } {
  const match = source.match(/^#\s+(.+?)(?:\n+|$)/);
  if (!match) {
    return { h1: null, body: source };
  }
  const rawTitle = stripMarkdownInline(match[1]).replace(/\s*beta\s*$/i, "").trim();
  return {
    h1: rawTitle || null,
    body: source.slice(match[0].length),
  };
}

function extractParagraphChunks(markdownBody: string): string[] {
  return markdownBody
    .replace(/````[\s\S]*?````/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .split("\n")
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !line.startsWith("#") &&
        !line.startsWith("![") &&
        !line.startsWith("> [!") &&
        !line.startsWith("|") &&
        line !== ">",
    )
    .map((line) => stripMarkdownInline(line.replace(/^[-*+]\s+/, "").replace(/^>\s*/, "")))
    .filter((line) => line.length > 0);
}

function buildExcerpt(markdownBody: string): string {
  const joined = extractParagraphChunks(markdownBody).join(" ").replace(/\s+/g, " ").trim();
  if (joined.length <= 160) return joined;
  return `${joined.slice(0, 157).trimEnd()}…`;
}

function makeHeadingSlug(text: string, seen: Map<string, number>): string {
  const base =
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-") || "section";
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

function resolveDocFile(
  sourcePath: string,
  locale: Locale,
  version: DocVersion,
): { markdown: string; isFallbackLocale: boolean } {
  const rootDir = version === "beta" ? CONTENT_DOCS_BETA_ROOT : CONTENT_DOCS_ROOT;
  if (locale === "en") {
    const enPath = path.join(rootDir, "en", sourcePath);
    if (fs.existsSync(enPath)) {
      return { markdown: fs.readFileSync(enPath, "utf8"), isFallbackLocale: false };
    }
  }
  const zhPath = path.join(rootDir, "zh", sourcePath);
  return {
    markdown: fs.readFileSync(zhPath, "utf8"),
    isFallbackLocale: locale === "en",
  };
}

function resolveAssetSrc(href: string, version: DocVersion): string {
  const clean = href.split("?")[0].split("#")[0];
  if (
    clean.startsWith("./assets/") ||
    clean.startsWith("../assets/") ||
    clean.startsWith("../../assets/")
  ) {
    const filename = clean.slice(clean.lastIndexOf("/") + 1);
    return version === "beta" ? `/docs/beta/assets/${filename}` : `/docs/assets/${filename}`;
  }
  return href;
}

function resolveShikiLang(lang: string): (typeof SHIKI_LANGS)[number] {
  const lower = lang.trim().toLowerCase();
  if ((SHIKI_LANGS as readonly string[]).includes(lower)) {
    return lower as (typeof SHIKI_LANGS)[number];
  }
  return LANG_ALIASES[lower] ?? "text";
}

export async function loadRenderedDoc(
  slug: string[],
  locale: Locale,
  version: DocVersion = "stable",
): Promise<RenderedDoc | null> {
  const match = getDocBySlug(slug, version);
  if (!match) return null;
  return renderDoc(match, locale, version);
}

async function renderDoc(
  match: NonNullable<ReturnType<typeof getDocBySlug>>,
  locale: Locale,
  version: DocVersion,
): Promise<RenderedDoc> {
  const { entry, section, subgroup } = match;
  const { markdown: rawMarkdown, isFallbackLocale } = resolveDocFile(
    entry.sourcePath,
    locale,
    version,
  );
  const withoutFm = stripFrontmatter(rawMarkdown);
  const preprocessed = preprocessNestedFences(withoutFm);
  const { h1, body } = extractLeadingH1(preprocessed);

  const highlighter = await getHighlighter();
  const toc: TOCItemType[] = [];
  const headingIds = new Map<string, number>();

  const instance = new Marked({ gfm: true, breaks: false });
  instance.use({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading): string {
        const innerHtml = this.parser.parseInline(tokens);
        const plainText = stripMarkdownInline(
          tokens.map((token) => ("text" in token ? token.text : token.raw)).join(""),
        );
        const id = makeHeadingSlug(plainText, headingIds);
        if (depth === 2 || depth === 3) {
          toc.push({ title: plainText, url: `#${id}`, depth });
        }
        return `<h${depth} id="${escapeHtml(id)}"><a class="docs-anchor" href="#${escapeHtml(
          id,
        )}" aria-label="${escapeHtml(plainText)}">#</a>${innerHtml}</h${depth}>\n`;
      },

      blockquote({ tokens }: Tokens.Blockquote): string {
        const firstToken = tokens[0];
        if (firstToken && firstToken.type === "paragraph" && firstToken.tokens?.length) {
          const firstRaw = firstToken.raw;
          const calloutMatch = firstRaw.match(
            /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\n|$)/i,
          );
          if (calloutMatch) {
            const kind = calloutMatch[1].toUpperCase();
            const label = CALLOUT_LABELS[locale][kind] ?? kind;
            const remainingFirst = firstRaw.slice(calloutMatch[0].length);
            const restTokens = tokens.slice(1);
            const rebuiltBody = remainingFirst
              ? `${this.parser.parse(instance.lexer(remainingFirst))}${this.parser.parse(
                  restTokens,
                )}`
              : this.parser.parse(restTokens);

            return `<aside class="docs-callout docs-callout-${kind.toLowerCase()}"><div class="docs-callout-title">${escapeHtml(
              label,
            )}</div><div class="docs-callout-body">${rebuiltBody}</div></aside>\n`;
          }
        }
        return `<blockquote>\n${this.parser.parse(tokens)}</blockquote>\n`;
      },

      code({ text, lang }: Tokens.Code): string {
        const rawLang = (lang || "").trim().toLowerCase();
        const displayLabel = rawLang || "text";
        const shikiLang = resolveShikiLang(rawLang);
        const copyLabel = locale === "zh-CN" ? "复制" : "Copy";
        const copiedLabel = locale === "zh-CN" ? "已复制" : "Copied";

        const highlightedHtml = highlighter.codeToHtml(text, {
          lang: shikiLang,
          themes: { light: "github-light", dark: "github-dark" },
        });

        return `<div class="docs-codeblock not-prose"><div class="docs-codeblock-header"><span class="docs-codeblock-lang">${escapeHtml(
          displayLabel,
        )}</span><button type="button" class="docs-copy-btn" data-copy-code="${escapeHtml(
          text,
        )}" data-copy-label="${escapeHtml(copyLabel)}" data-copied-label="${escapeHtml(
          copiedLabel,
        )}">${escapeHtml(copyLabel)}</button></div><div class="docs-codeblock-body">${highlightedHtml}</div></div>\n`;
      },

      link({ href, title, tokens }: Tokens.Link): string {
        const innerHtml = this.parser.parseInline(tokens);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";

        if (href.startsWith("http://") || href.startsWith("https://")) {
          return `<a href="${escapeHtml(
            href,
          )}"${titleAttr} target="_blank" rel="noreferrer">${innerHtml}</a>`;
        }

        const resolvedDocHref = resolveRelativeDocHref(entry.sourcePath, href, locale, version);
        if (resolvedDocHref) {
          return `<a href="${escapeHtml(mainSiteHref(resolvedDocHref))}"${titleAttr}>${innerHtml}</a>`;
        }

        return `<a href="${escapeHtml(href)}"${titleAttr}>${innerHtml}</a>`;
      },

      // The manual also uses raw img tags for screenshots with a fixed width.
      html({ text }: Tokens.HTML | Tokens.Tag): string {
        return text.replace(
          /(<img\b[^>]*?\ssrc=["'])(\.\.?\/assets\/[^"']+)(["'])/gi,
          (_, prefix, href, quote) => prefix + resolveAssetSrc(href, version) + quote,
        );
      },

      image({ href, title, text }: Tokens.Image): string {
        const src = resolveAssetSrc(href, version);
        const alt = text || title || "";
        const caption = alt ? `<figcaption>${escapeHtml(alt)}</figcaption>` : "";
        return `<figure class="docs-figure not-prose"><button type="button" class="docs-img-zoom" data-zoom-src="${escapeHtml(
          src,
        )}" data-zoom-alt="${escapeHtml(alt)}" aria-label="${escapeHtml(
          alt || "Zoom screenshot",
        )}"><img src="${escapeHtml(src)}" alt="${escapeHtml(
          alt,
        )}" loading="lazy" /></button>${caption}</figure>\n`;
      },

      table(token: Tokens.Table): string {
        let headerHtml = "<tr>";
        for (const cell of token.header) {
          const alignAttr = cell.align ? ` style="text-align:${cell.align}"` : "";
          headerHtml += `<th${alignAttr}>${this.parser.parseInline(cell.tokens)}</th>`;
        }
        headerHtml += "</tr>\n";

        let bodyHtml = "";
        for (const row of token.rows) {
          bodyHtml += "<tr>";
          for (const cell of row) {
            const alignAttr = cell.align ? ` style="text-align:${cell.align}"` : "";
            bodyHtml += `<td${alignAttr}>${this.parser.parseInline(cell.tokens)}</td>`;
          }
          bodyHtml += "</tr>\n";
        }

        return `<div class="docs-table-wrap"><table><thead>\n${headerHtml}</thead><tbody>\n${bodyHtml}</tbody></table></div>\n`;
      },
    },
  });

  const html = instance.parse(body, { async: false }) as string;
  const title = entry.title[locale] || h1 || entry.title["zh-CN"];
  const sectionTitle = section ? section.title[locale] : null;
  const subgroupTitle = subgroup ? subgroup.title[locale] : null;

  return {
    slug: entry.slug,
    version,
    href: getDocHref(locale, entry.slug, version),
    title,
    sectionTitle,
    subgroupTitle,
    beta: Boolean(entry.beta),
    isFallbackLocale,
    description: buildExcerpt(body),
    toc,
    html,
    rawMarkdown: withoutFm.trim(),
  };
}

let searchIndexCache: SearchableDocChunk[] | null = null;

export async function getFumadocsSearchIndexes(): Promise<SearchableDocChunk[]> {
  if (searchIndexCache) return searchIndexCache;

  const versions: DocVersion[] = ["stable"];
  const locales: Locale[] = ["zh-CN", "en"];
  const allChunks: SearchableDocChunk[] = [];

  for (const version of versions) {
    const sections = getDocsSections(version);
    const allEntries = getAllDocEntries(version);

    for (const locale of locales) {
      const sectionTitleBySlug = new Map<string, string>();
      for (const section of sections) {
        for (const item of section.items) {
          sectionTitleBySlug.set(item.slug.join("/"), section.title[locale]);
        }
        for (const subgroup of section.subgroups ?? []) {
          for (const item of subgroup.items) {
            sectionTitleBySlug.set(
              item.slug.join("/"),
              `${section.title[locale]} / ${subgroup.title[locale]}`,
            );
          }
        }
      }

      for (const entry of allEntries) {
        const { markdown } = resolveDocFile(entry.sourcePath, locale, version);
        const withoutFm = stripFrontmatter(markdown);
        const { body } = extractLeadingH1(preprocessNestedFences(withoutFm));

        const headingIds = new Map<string, number>();
        const headings: { id: string; text: string }[] = [];
        for (const line of body.split("\n")) {
          const m = line.match(/^(#{2,3})\s+(.+)$/);
          if (m) {
            const text = stripMarkdownInline(m[2]);
            const id = makeHeadingSlug(text, headingIds);
            headings.push({ id, text });
          }
        }

        const key = entry.slug.join("/");
        const href = getDocHref(locale, entry.slug, version);

        allChunks.push({
          id: `${version}:${locale}:${href}`,
          url: mainSiteHref(href),
          locale,
          version,
          title: entry.title[locale],
          sectionTitle:
            sectionTitleBySlug.get(key) ?? (locale === "zh-CN" ? "总览" : "Overview"),
          headings,
          paragraphs: extractParagraphChunks(body),
        });
      }
    }
  }

  searchIndexCache = allChunks;
  return allChunks;
}
