import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Locale } from "@/lib/content";


export type AssetKey =
  | "macos-arm64"
  | "macos-x64"
  | "linux-appimage"
  | "linux-deb"
  | "linux-rpm"
  | "linux-arch"
  | "linux-arm64-appimage"
  | "linux-arm64-deb"
  | "linux-arm64-rpm"
  | "linux-arm64-arch"
  | "windows-exe"
  | "windows-msi"
  | "windows-zip"
  | "windows-arm64-exe"
  | "windows-arm64-msi"
  | "windows-arm64-zip"
  | "sha256";

export type OptionalAssetKey =
  | "linux-arch"
  | "linux-arm64-appimage"
  | "linux-arm64-deb"
  | "linux-arm64-rpm"
  | "linux-arm64-arch"
  | "windows-arm64-exe"
  | "windows-arm64-msi"
  | "windows-arm64-zip";

export interface ReleaseAsset {
  key: AssetKey;
  name: string;
  url: string;
  sizeLabel?: string;
}

export interface ReleaseInfo {
  version: string;
  tag: string;
  publishedAt: string;
  htmlUrl: string;
  assets: Record<Exclude<AssetKey, OptionalAssetKey>, ReleaseAsset> &
    Partial<Record<OptionalAssetKey, ReleaseAsset>>;
}

export interface ChangelogSection {
  subheading?: boolean;
  paragraphs?: string[];
  heading: string;
  bullets: string[];
}

export interface ChangelogEntry {
  paragraphs?: string[];
  version: string;
  date: string;
  summary: string;
  sections: ChangelogSection[];
  bullets: string[];
  releaseUrl: string;
}

const GITHUB_RELEASE_API = "https://api.github.com/repos/DEEIX-AI/plinth/releases/latest";
const GITHUB_RELEASES_LIST_API = "https://api.github.com/repos/DEEIX-AI/plinth/releases?per_page=30";
const GITHUB_LATEST_REDIRECT_URL = "https://github.com/DEEIX-AI/plinth/releases/latest";
const GITHUB_RELEASES_TAG_BASE = "https://github.com/DEEIX-AI/plinth/releases/tag";
const GITHUB_RAW_BASE = "https://raw.githubusercontent.com/DEEIX-AI/plinth/main";
const FALLBACK_VERSION = "0.1.7";
export { FALLBACK_VERSION as documentationVersion };
const FALLBACK_PUBLISHED_AT = "2027-01-02T11:42:41Z";

const GITHUB_TIMEOUT_MS = 8000;
// Preview the exact release bundled with this checkout without requesting newer GitHub data.
const bundledOnly = process.env.PLINTH_RELEASE_SOURCE === "local";

// Keep the local release and changelog fallbacks reachable during a stalled build.
function fetchGitHub(url: string, options: RequestInit) {
  const init: RequestInit = {
    ...options,
    signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
  };
  return fetch(url, init);
}

const FALLBACK_SIZES: Partial<Record<AssetKey, number>> = {
  "macos-arm64": 14868596,
  "macos-x64": 16436158,
  "linux-appimage": 13777400,
  "linux-deb": 10687770,
  "linux-rpm": 10673947,
  "linux-arch": 13546957,
  "linux-arm64-appimage": 12749320,
  "linux-arm64-deb": 10042670,
  "linux-arm64-rpm": 10038652,
  "linux-arm64-arch": 12737236,
  "windows-exe": 9662996,
  "windows-msi": 13470456,
  "windows-zip": 13067474,
  "windows-arm64-exe": 8442445,
  "windows-arm64-msi": 12360440,
  "windows-arm64-zip": 12023866,
  sha256: 2683,
};

function formatMegabytes(bytes: number): string | undefined {
  if (!Number.isFinite(bytes) || bytes < 100_000) return undefined;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const DEFAULT_DOWNLOAD_BASE = "https://dl.plinthwrite.com";

function buildAssetUrl(tag: string, name: string): string {
  const customBase = (
    process.env.NEXT_PUBLIC_DOWNLOAD_BASE_URL || DEFAULT_DOWNLOAD_BASE
  ).replace(/\/+$/, "");
  const query = name === "SHA256SUMS" ? "" : "?src=site";
  return `${customBase}/${encodeURIComponent(tag)}/${encodeURIComponent(name)}${query}`;
}

const OPTIONAL_ASSET_KEYS: OptionalAssetKey[] = [
  "linux-arch",
  "linux-arm64-appimage",
  "linux-arm64-deb",
  "linux-arm64-rpm",
  "linux-arm64-arch",
  "windows-arm64-exe",
  "windows-arm64-msi",
  "windows-arm64-zip",
];

function buildDefaultAssets(version: string, tag: string): ReleaseInfo["assets"] {
  const isPrerelease = PRERELEASE_TAG_RE.test(tag);
  const includesArm64 = compareSemver(version, "0.1.0") >= 0;
  const specs: { key: AssetKey; name: string }[] = [
    { key: "macos-arm64", name: `Plinth-${version}-macos-arm64.dmg` },
    { key: "macos-x64", name: `Plinth-${version}-macos-x64.dmg` },
    { key: "linux-appimage", name: `Plinth-${version}-linux-x64.AppImage` },
    { key: "linux-deb", name: `Plinth-${version}-linux-x64.deb` },
    { key: "linux-rpm", name: `Plinth-${version}-linux-x64.rpm` },
    ...(isPrerelease ? [] : [{ key: "linux-arch" as const, name: `plinth-${version}-1-x86_64.pkg.tar.zst` }]),
    ...(includesArm64
      ? [
          { key: "linux-arm64-appimage" as const, name: `Plinth-${version}-linux-arm64.AppImage` },
          { key: "linux-arm64-deb" as const, name: `Plinth-${version}-linux-arm64.deb` },
          { key: "linux-arm64-rpm" as const, name: `Plinth-${version}-linux-arm64.rpm` },
          ...(isPrerelease
            ? []
            : [{ key: "linux-arm64-arch" as const, name: `plinth-${version}-1-aarch64.pkg.tar.zst` }]),
        ]
      : []),
    { key: "windows-exe", name: `Plinth-${version}-windows-x64-setup.exe` },
    { key: "windows-msi", name: `Plinth-${version}-windows-x64.msi` },
    { key: "windows-zip", name: `Plinth-${version}-windows-x64-portable.zip` },
    ...(includesArm64
      ? [
          { key: "windows-arm64-exe" as const, name: `Plinth-${version}-windows-arm64-setup.exe` },
          { key: "windows-arm64-msi" as const, name: `Plinth-${version}-windows-arm64.msi` },
          { key: "windows-arm64-zip" as const, name: `Plinth-${version}-windows-arm64-portable.zip` },
        ]
      : []),
    { key: "sha256", name: "SHA256SUMS" },
  ];

  const entries = specs.map(({ key, name }) => {
    const fallbackBytes = version === FALLBACK_VERSION ? FALLBACK_SIZES[key] : undefined;
    return [
      key,
      {
        key,
        name,
        url: buildAssetUrl(tag, name),
        sizeLabel: fallbackBytes !== undefined ? formatMegabytes(fallbackBytes) : undefined,
      } satisfies ReleaseAsset,
    ];
  });

  return Object.fromEntries(entries) as ReleaseInfo["assets"];
}

const MATCHERS: [AssetKey, (name: string) => boolean][] = [
  ["macos-arm64", (n) => n.endsWith("-macos-arm64.dmg")],
  ["macos-x64", (n) => n.endsWith("-macos-x64.dmg")],
  ["linux-appimage", (n) => n.endsWith("-linux-x64.AppImage")],
  ["linux-deb", (n) => n.endsWith("-linux-x64.deb")],
  ["linux-rpm", (n) => n.endsWith("-linux-x64.rpm")],
  ["linux-arch", (n) => n.endsWith("-x86_64.pkg.tar.zst")],
  ["linux-arm64-appimage", (n) => n.endsWith("-linux-arm64.AppImage")],
  ["linux-arm64-deb", (n) => n.endsWith("-linux-arm64.deb")],
  ["linux-arm64-rpm", (n) => n.endsWith("-linux-arm64.rpm")],
  ["linux-arm64-arch", (n) => n.endsWith("-aarch64.pkg.tar.zst")],
  ["windows-exe", (n) => n.endsWith("-windows-x64-setup.exe")],
  ["windows-msi", (n) => n.endsWith("-windows-x64.msi")],
  ["windows-zip", (n) => n.endsWith("-windows-x64-portable.zip")],
  ["windows-arm64-exe", (n) => n.endsWith("-windows-arm64-setup.exe")],
  ["windows-arm64-msi", (n) => n.endsWith("-windows-arm64.msi")],
  ["windows-arm64-zip", (n) => n.endsWith("-windows-arm64-portable.zip")],
  ["sha256", (n) => n === "SHA256SUMS"],
];

interface GitHubReleaseAsset {
  name?: string;
  size?: number;
  browser_download_url?: string;
}

interface GitHubReleasePayload {
  tag_name?: string;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string;
  html_url?: string;
  body?: string;
  assets?: GitHubReleaseAsset[];
}

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "plinth-site",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

function buildReleaseFromPayload(
  data: GitHubReleasePayload,
  fallbackPublishedAt: string,
): ReleaseInfo | null {
  const tag = data.tag_name?.trim();
  if (!tag) return null;

  const version = tag.replace(/^v/, "");
  const assets = buildDefaultAssets(version, tag);

  if (Array.isArray(data.assets) && data.assets.length > 0) {
    // Reflect the exact optional assets published on this release instead of guessing missing ones.
    for (const key of OPTIONAL_ASSET_KEYS) {
      delete assets[key];
    }
  }

  for (const item of data.assets ?? []) {
    const name = item.name;
    if (!name) continue;
    for (const [key, match] of MATCHERS) {
      if (match(name)) {
        assets[key] = {
          key,
          name,
          url: buildAssetUrl(tag, name),
          sizeLabel: typeof item.size === "number" ? formatMegabytes(item.size) : undefined,
        };
        break;
      }
    }
  }

  return {
    version,
    tag,
    publishedAt: data.published_at ?? fallbackPublishedAt,
    htmlUrl: data.html_url ?? `${GITHUB_RELEASES_TAG_BASE}/${tag}`,
    assets,
  };
}

async function resolveTagFromLatestRedirect(): Promise<string | null> {
  try {
    const res = await fetchGitHub(GITHUB_LATEST_REDIRECT_URL, {
      method: "HEAD",
      redirect: "manual",
      headers: {
        "User-Agent": "plinth-site",
      },
    });
    const location = res.headers.get("location");
    if (!location) return null;
    const match = /\/releases\/tag\/([^/?#]+)/.exec(location);
    return match?.[1] ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

async function releaseFromRedirect(fallback: ReleaseInfo): Promise<ReleaseInfo | null> {
  const tag = await resolveTagFromLatestRedirect();
  if (!tag || !isCurrentStable(tag)) return null;
  const version = tag.slice(1);
  return {
    version,
    tag,
    publishedAt: tag === fallback.tag ? fallback.publishedAt : "",
    htmlUrl: `${GITHUB_RELEASES_TAG_BASE}/${tag}`,
    assets: buildDefaultAssets(version, tag),
  };
}

export async function getLatestRelease(): Promise<ReleaseInfo> {
  const fallbackTag = `v${FALLBACK_VERSION}`;
  const fallback: ReleaseInfo = {
    version: FALLBACK_VERSION,
    tag: fallbackTag,
    publishedAt: FALLBACK_PUBLISHED_AT,
    htmlUrl: `${GITHUB_RELEASES_TAG_BASE}/${fallbackTag}`,
    assets: buildDefaultAssets(FALLBACK_VERSION, fallbackTag),
  };

  if (bundledOnly) return fallback;
  try {
    const res = await fetchGitHub(GITHUB_RELEASE_API, { headers: githubHeaders() });

    if (!res.ok) {
      return (await releaseFromRedirect(fallback)) ?? fallback;
    }

    const data = (await res.json()) as GitHubReleasePayload;
    if (!data.draft && !data.prerelease && data.tag_name && isCurrentStable(data.tag_name)) {
      return buildReleaseFromPayload(data, FALLBACK_PUBLISHED_AT) ?? fallback;
    }
    return (await releaseFromRedirect(fallback)) ?? fallback;
  } catch {
    return (await releaseFromRedirect(fallback)) ?? fallback;
  }
}

const STABLE_TAG_RE = /^v\d+\.\d+\.\d+$/;
const PRERELEASE_TAG_RE = /^v\d+\.\d+\.\d+-(alpha|beta|rc)\.[1-9]\d*$/;

function isCurrentStable(tag: string): boolean {
  return STABLE_TAG_RE.test(tag) && compareSemver(tag.slice(1), FALLBACK_VERSION) >= 0;
}

function isWebsitePrerelease(tag: string): boolean {
  // The first RC was reserved for GitHub only in Plinth's release plan.
  return tag !== "v0.1.0-rc.1" && PRERELEASE_TAG_RE.test(tag);
}

// Share public data across translations in one static build, never across dev requests.
function cacheForBuild<T>(load: (key: string) => Promise<T>) {
  const results = new Map<string, Promise<T>>();
  return (key = "") => {
    if (!import.meta.env?.PROD) return load(key);
    const result = results.get(key) ?? load(key);
    results.set(key, result);
    return result;
  };
}

const getReleaseList = cacheForBuild(async (): Promise<GitHubReleasePayload[]> => {
  const res = await fetchGitHub(GITHUB_RELEASES_LIST_API, { headers: githubHeaders() });
  if (!res.ok) throw new Error(`GitHub releases unavailable (${res.status})`);
  return (await res.json()) as GitHubReleasePayload[];
});

export async function getLatestBetaRelease(stableVersion?: string): Promise<ReleaseInfo | null> {
  if (bundledOnly) return null;
  try {
    const items = await getReleaseList();
    const candidates = items
      .filter(
        (item) =>
          !item.draft &&
          item.prerelease &&
          typeof item.tag_name === "string" &&
          isWebsitePrerelease(item.tag_name.trim()),
      )
      .map((item) => ({
        item,
        version: item.tag_name!.trim().slice(1),
      }))
      .sort((a, b) => compareSemver(b.version, a.version));

    const newest = candidates[0];
    if (!newest) return null;
    if (stableVersion && compareSemver(newest.version, stableVersion) <= 0) {
      return null;
    }

    return buildReleaseFromPayload(newest.item, FALLBACK_PUBLISHED_AT);
  } catch {
    return null;
  }
}

function withFlatBullets(
  entry: Omit<ChangelogEntry, "bullets">,
): ChangelogEntry {
  return {
    ...entry,
    bullets: entry.sections.flatMap((section) => section.bullets),
  };
}

const FALLBACK_CHANGELOG: Record<Locale, ChangelogEntry[]> = {
  "zh-CN": [
    withFlatBullets({
      version: "0.0.8",
      date: "2026-12-12",
      summary: "",
      sections: [
        {
          heading: "✨ 新功能",
          bullets: [
            "新增应用内稳定版 / 测试版更新通道切换（设置 › 通用 › 更新），支持按需抢先体验 Beta 版本（[#266](https://github.com/DEEIX-AI/plinth/issues/266)）",
            "新增原生 Bases（`.base`）数据库视图预览与双向属性编辑（[#256](https://github.com/DEEIX-AI/plinth/issues/256)）",
            "新增本地版本历史快照、「视图」菜单窗口置顶切换以及清空最近打开记录命令（[#223](https://github.com/DEEIX-AI/plinth/issues/223)）",
            "支持跨窗口拖出与合并标签页，并支持重新打开已关闭的未保存草稿（[#217](https://github.com/DEEIX-AI/plinth/issues/217)）",
            "新增 Word（`.docx`）XML 文档原生阅读与导入支持，并统一资料库文件卡片样式（[#182](https://github.com/DEEIX-AI/plinth/issues/182)）",
          ],
        },
        {
          heading: "⚡ 优化与性能",
          bullets: [
            "将同步、导入、导出与移入废纸篓操作迁出界面主线程，提升日常编辑流畅度（[#49](https://github.com/DEEIX-AI/plinth/issues/49)）",
            "统一 Markdown 正文排版对齐基线与纵向段落节奏间距，精简安装包体积（[#184](https://github.com/DEEIX-AI/plinth/issues/184), [#176](https://github.com/DEEIX-AI/plinth/issues/176)）",
          ],
        },
        {
          heading: "🐛 问题修复",
          bullets: [
            "修复纯文本粘贴转义、HTML 表格粘贴、冲突处理边界及常规字重匹配等问题（[#196](https://github.com/DEEIX-AI/plinth/issues/196), [#201](https://github.com/DEEIX-AI/plinth/issues/201), [#214](https://github.com/DEEIX-AI/plinth/issues/214)）",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.8`,
    }),
    withFlatBullets({
      version: "0.0.6",
      date: "2026-12-08",
      summary: "",
      sections: [
        {
          heading: "✨ 新功能",
          bullets: [
            "Markdown 表格默认按全宽排版并支持拖拽调整列宽（[#38](https://github.com/DEEIX-AI/plinth/pull/38)）",
            "实时 Markdown 写作新增可点击且不标脏原文的文末虚拟空行，并在专注模式下淡化空行（[#71](https://github.com/DEEIX-AI/plinth/pull/71)）",
            "在 Markdown 解析中支持 LaTeX 定界符（`\\(...\\)`、`\\[...\\]`）与表格公式保护（[#59](https://github.com/DEEIX-AI/plinth/pull/59)）",
            "新增侧栏文件悬停预览卡片（正文摘要、修改时间与字数），重设计写作状态栏并新增顶栏常驻设置按钮（[#68](https://github.com/DEEIX-AI/plinth/pull/68), [#70](https://github.com/DEEIX-AI/plinth/pull/70), [#71](https://github.com/DEEIX-AI/plinth/pull/71)）",
            "默认开启自动保存与持久标签页，在当前活跃目录内新建笔记，拖入图片自动归档至工作区附件目录，并支持自定义主题字间距",
            "新增最近项目、全部保存/重载，以及将带未保存修改与撤销历史的标签页移入新窗口的工作流命令（[#53](https://github.com/DEEIX-AI/plinth/pull/53)）",
            "新增 Windows Scoop 安装支持与清单文件（[#28](https://github.com/DEEIX-AI/plinth/issues/28)）",
            "Windows 安装包默认关联 `.md` 与 `.markdown` 文件并注册文档图标（[#31](https://github.com/DEEIX-AI/plinth/issues/31)）",
            "新增 L0 扩展系统（`plinth-ext`）与独立的 `plinth-richtext` 宿主示例（[#60](https://github.com/DEEIX-AI/plinth/pull/60)）",
          ],
        },
        {
          heading: "⚡ 优化与性能",
          bullets: [
            "优化 CJK 与网格文本的滚动绘制路径，提升滚动性能（[#12](https://github.com/DEEIX-AI/plinth/issues/12)）",
            "取消侧栏文件树横向滚动以固定宽度显示，并更新专注模式图标（[#71](https://github.com/DEEIX-AI/plinth/pull/71)）",
            "右侧停靠终端在窗口较窄时自动回退至底部显示（[#70](https://github.com/DEEIX-AI/plinth/pull/70)）",
            "拆分独立的 `plinth-markdown` crate，解耦 Markdown 与排版层的依赖（[#57](https://github.com/DEEIX-AI/plinth/pull/57), [#58](https://github.com/DEEIX-AI/plinth/pull/58)）",
          ],
        },
        {
          heading: "🐛 问题修复",
          bullets: [
            "修复 Linux Wayland 窗口圆角与外边框绘制协调问题（[#62](https://github.com/DEEIX-AI/plinth/issues/62)）",
            "从外观设置中移除无效的状态栏开关（[#63](https://github.com/DEEIX-AI/plinth/issues/63)）",
            "修复实时 Markdown 输入法组字与越界滚动导致的排版抖动（[#70](https://github.com/DEEIX-AI/plinth/pull/70)）",
            "保留 Markdown 列表中的空行并修复列表空行删除行为（[#38](https://github.com/DEEIX-AI/plinth/pull/38)）",
            "在 `plinth-cli` 中保留 CRLF/LF 行尾、UTF-8 BOM 与只读文件权限校验（[#6](https://github.com/DEEIX-AI/plinth/issues/6), [#17](https://github.com/DEEIX-AI/plinth/issues/17)）",
            "加固 `plinth-cli` 工作区边界校验，防御相对软链接绕过、Unix 反斜杠文件名以及非常规文件/命名管道阻塞（[#18](https://github.com/DEEIX-AI/plinth/issues/18), [#19](https://github.com/DEEIX-AI/plinth/issues/19), [#20](https://github.com/DEEIX-AI/plinth/issues/20)）",
            "修复 `plinth-cli` 大纲行内代码围栏、参数解析与文件锁超时问题（[#45](https://github.com/DEEIX-AI/plinth/pull/45)）",
            "加固 ZIP、EPUB、PDF、SVG、图表与代码围栏预览解析器的边界与安全性（[#39](https://github.com/DEEIX-AI/plinth/pull/39)）",
            "加固 ConPTY 缓冲写入、OSC 转义校验与 `SIGCHLD` 信号处理（[#44](https://github.com/DEEIX-AI/plinth/pull/44)）",
            "加固同步与工作区路径校验、光标/路径安全性及后端 VFS 处理（[#40](https://github.com/DEEIX-AI/plinth/pull/40)）",
            "修复备份退出丢失、Windows 终端注入、Pandoc 死锁及文档预览崩溃问题（[#46](https://github.com/DEEIX-AI/plinth/pull/46)）",
            "后台保存大型 GB18030 文件时保留外部修改，并修复批量保存锁与正则替换边界问题（[#53](https://github.com/DEEIX-AI/plinth/pull/53)）",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.6`,
    }),
    withFlatBullets({
      version: "0.0.5",
      date: "2026-12-06",
      summary: "",
      sections: [
        {
          heading: "✨ 新功能",
          bullets: [
            "通过左侧手柄选择、拖拽重排并转换 Markdown 块，移动时保留原文行尾和未触及的代码块",
            "属性面板支持嵌套列表与对象，并可通过 YAML 代码块导入和导出字段",
            "表格支持行列手柄操作，正文支持双链与斜杠补全、实时公式预览与图片灯箱查看",
            "在「文件与同步」中管理云盘文件夹（索引时跳过仅在线文件、自动合并互不重叠的修改），支持 Git、GitHub、S3 兼容存储或 WebDAV 作为可选同步后端",
            "通过桌面端或 CLI 导入 Notion、飞书导出包、Word 文档与 Markdown；支持导出 PDF、HTML、图片或 Markdown 包并保存常用导出预设",
          ],
        },
        {
          heading: "⚡ 优化与性能",
          bullets: [
            "加快长列表实时预览的响应与渲染速度",
            "改善编辑器与预览中多语言字形排版和双向文字显示",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.5`,
    }),
    withFlatBullets({
      version: "0.0.4",
      date: "2026-12-05",
      summary: "",
      sections: [
        {
          heading: "✨ 新功能",
          bullets: [
            "重设计主题设置：可分别选择浅色与深色主题，随机生成并预览主题后保存为自定义主题，并内置三浅三深共六套主题",
          ],
        },
        {
          heading: "⚡ 优化与性能",
          bullets: [
            "首页文件夹卡片过长标题改为末尾省略，保留开头名称（[#7](https://github.com/DEEIX-AI/plinth/issues/7)）",
            "改善「快速打开」次要文本对比度（[#8](https://github.com/DEEIX-AI/plinth/issues/8)）以及 `Plinth Day` 主题链接对比度（[#10](https://github.com/DEEIX-AI/plinth/issues/10)）",
            "更新应用图标与官网域名",
          ],
        },
        {
          heading: "🐛 问题修复",
          bullets: [
            "分离 Mermaid 流程图中的双向箭头并对齐回边节点（[#9](https://github.com/DEEIX-AI/plinth/issues/9)）",
            "恢复 macOS IDEA 键位方案下用 `Command-P` 打开快速打开面板（[#11](https://github.com/DEEIX-AI/plinth/issues/11)）",
            "将行编辑命令限制在 Markdown 代码围栏内，不跨越围栏边界（[#13](https://github.com/DEEIX-AI/plinth/issues/13)）",
            "保留 `$5–$10` 等货币金额中的美元符号，不再误解析为行内公式（[#14](https://github.com/DEEIX-AI/plinth/issues/14)）",
            "向 Markdown 表格单元格粘贴多行纯文本时保留在同一单元格内（[#15](https://github.com/DEEIX-AI/plinth/issues/15)）",
            "优化任务列表逐级退出缩进（子项保留在原父项下）、空行及引用内空行的光标与输入法跟随，以及聚焦单元格时按字面显示标题和任务标记（[#21](https://github.com/DEEIX-AI/plinth/pull/21)）",
            "为 macOS 红绿灯窗口按钮与侧栏切换按钮之间增加外边距",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.4`,
    }),
    withFlatBullets({
      version: "0.0.3",
      date: "2026-12-04",
      summary: "",
      sections: [
        {
          heading: "✨ 新功能",
          bullets: [
            "在正文中直接编辑 Markdown 表格，支持增删行列、按列排序、复制或清空选中单元格区域，以及大表格键盘导航按需读取行",
            "支持通过代码块语言徽章或输入起始围栏选择代码语言（[#4](https://github.com/DEEIX-AI/plinth/pull/4)）",
            "新增 macOS 原生菜单栏（显示当前生效快捷键）、重新组织桌面设置，并支持调整 Markdown 字间距",
            "桌面端与 CLI 保存共用工作区写入锁，且归属记录保存失败时 CLI 会报告正文最新修订号",
            "官网更新「声音与声学工作台」示例（英文版位于 `/`，简体中文版位于 `/zh`），支持按屏幕像素密度渲染",
          ],
        },
        {
          heading: "⚡ 优化与性能",
          bullets: [
            "笔记卡片和搜索预览显示表头与列对齐，更快恢复最近访问的目录，并保持附件预览加载时的文件名稳定",
            "优化启动主页布局、图标与标题分隔线",
            "将「连接 Agent」移至实验性功能，并移除 Telegram 连接器（[#1](https://github.com/DEEIX-AI/plinth/pull/1)）",
          ],
        },
        {
          heading: "🐛 问题修复",
          bullets: [
            "允许为单独打开的 Markdown 文件展示大纲视图（[#5](https://github.com/DEEIX-AI/plinth/pull/5)）",
            "修复 Markdown 表格列内图片的缩放显示（[#3](https://github.com/DEEIX-AI/plinth/pull/3)）",
            "搜索索引更新期间保留新近编辑的笔记，避免从搜索结果中漏掉",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.3`,
    }),
    withFlatBullets({
      version: "0.0.2",
      date: "2026-12-03",
      summary: "",
      sections: [
        {
          heading: "✨ 新功能",
          bullets: [
            "扩展 Markdown 实时排版输入规则，并支持含引用链接文档的局部增量解析",
            "新增 7 种 Mermaid 图表原生渲染及 Markdown 代码块完整语法高亮",
            "新增 `.plinth/` 工作区规范、字级 AI 内容归属界面与 Agent 设置，并在 macOS 应用及 DMG 包中内置 `plinth-cli`",
            "新增性能 HUD、macOS 默认 `.md` 文件关联、侧栏工作区底栏、扁平视图/大纲切换以及工作区菜单中的「设置」入口",
            "新增 `plinth-web` WebAssembly 实时画布展示",
          ],
        },
        {
          heading: "⚡ 优化与性能",
          bullets: [
            "新增 macOS `CALayer` 硬件光标叠加层以提升光标渲染流畅度",
            "移除旧版 Git 界面、SSH/WSL、Vim 与十六进制编辑模块，进一步聚焦本地优先的 Markdown 写作体验",
          ],
        },
        {
          heading: "🐛 问题修复",
          bullets: [
            "修复实时 Markdown 编辑中空行方向键跳转与列表插入连行问题",
            "修复 macOS 硬件光标 Y 轴翻转以及 `wasm32` 线程/VFS 兼容性问题",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.2`,
    }),
    withFlatBullets({
      version: "0.0.1",
      date: "2026-12-02",
      summary: "Plinth 首个公开版本面向 macOS、Linux 和 Windows，提供本地优先的 Markdown 写作工作区。",
      sections: [
        {
          heading: "✨ 新功能",
          bullets: [
            "打开现有目录并在笔记库中浏览文件，笔记以普通 Markdown 文件形式保存在原处",
            "支持实时排版、YAML 属性、双链、公式与图表写作",
            "支持搜索笔记标题与正文，并在工作区内预览参考文件",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.1`,
    }),
  ],
  en: [
    withFlatBullets({
      version: "0.0.8",
      date: "2026-12-12",
      summary: "",
      sections: [
        {
          heading: "✨ Feature",
          bullets: [
            "Add an in-app Stable / Beta update channel switcher in Settings › General › Updates so users can opt into Beta builds early ([#266](https://github.com/DEEIX-AI/plinth/issues/266))",
            "Add native Bases (`.base`) database view preview and two-way property editing ([#256](https://github.com/DEEIX-AI/plinth/issues/256))",
            "Add local version history snapshots, an Always on Top toggle in the View menu, and a command to clear recent items ([#223](https://github.com/DEEIX-AI/plinth/issues/223))",
            "Support detaching and merging tabs across windows and reopening recently closed drafts ([#217](https://github.com/DEEIX-AI/plinth/issues/217))",
            "Add native Word (`.docx`) XML reading and import support and unify library file card styling ([#182](https://github.com/DEEIX-AI/plinth/issues/182))",
          ],
        },
        {
          heading: "⚡ Optimization",
          bullets: [
            "Move sync, import, export, and move-to-trash operations off the UI thread for smoother everyday editing ([#49](https://github.com/DEEIX-AI/plinth/issues/49))",
            "Align Markdown reading margins to consistent vertical rails and slim down release installers ([#184](https://github.com/DEEIX-AI/plinth/issues/184), [#176](https://github.com/DEEIX-AI/plinth/issues/176))",
          ],
        },
        {
          heading: "🐛 Fixed",
          bullets: [
            "Fix plain-text paste escaping, HTML table pasting, conflict resolution recovery, and Regular font weight resolution ([#196](https://github.com/DEEIX-AI/plinth/issues/196), [#201](https://github.com/DEEIX-AI/plinth/issues/201), [#214](https://github.com/DEEIX-AI/plinth/issues/214))",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.8`,
    }),
    withFlatBullets({
      version: "0.0.6",
      date: "2026-12-08",
      summary: "",
      sections: [
        {
          heading: "✨ Feature",
          bullets: [
            "Default Markdown tables to full width with draggable column widths ([#38](https://github.com/DEEIX-AI/plinth/pull/38))",
            "Add a clickable virtual trailing blank line in live Markdown editing without dirtying the file, and dim blank lines in Focus Mode ([#71](https://github.com/DEEIX-AI/plinth/pull/71))",
            "Add LaTeX delimiter (`\\(...\\)`, `\\[...\\]`) and table math protection in Markdown parsing ([#59](https://github.com/DEEIX-AI/plinth/pull/59))",
            "Add sidebar file hover preview cards (excerpt, modified time, and word count), redesign the writing status bar, and add a persistent top-bar Settings button ([#68](https://github.com/DEEIX-AI/plinth/pull/68), [#70](https://github.com/DEEIX-AI/plinth/pull/70), [#71](https://github.com/DEEIX-AI/plinth/pull/71))",
            "Enable auto-save and persistent tabs by default, create notes in the active folder, embed dropped images into the workspace attachments directory, and support custom theme letter spacing",
            "Add workflow commands for recent projects, save/reload all files, and moving a tab with unsaved edits and undo history to a new window ([#53](https://github.com/DEEIX-AI/plinth/pull/53))",
            "Add Windows Scoop installation support and bucket manifest ([#28](https://github.com/DEEIX-AI/plinth/issues/28))",
            "Associate `.md` and `.markdown` files with document icons by default in Windows installers ([#31](https://github.com/DEEIX-AI/plinth/issues/31))",
            "Add the L0 extension system (`plinth-ext`) and standalone `plinth-richtext` host example ([#60](https://github.com/DEEIX-AI/plinth/pull/60))",
          ],
        },
        {
          heading: "⚡ Optimization",
          bullets: [
            "Speed up CJK and grid text scrolling draw paths ([#12](https://github.com/DEEIX-AI/plinth/issues/12))",
            "Clamp the sidebar file tree to the panel width without horizontal scrolling and update the Focus Mode icon ([#71](https://github.com/DEEIX-AI/plinth/pull/71))",
            "Automatically dock right-side terminals to the bottom when the window is narrow ([#70](https://github.com/DEEIX-AI/plinth/pull/70))",
            "Extract standalone `plinth-markdown` and decouple Markdown/typeset layers ([#57](https://github.com/DEEIX-AI/plinth/pull/57), [#58](https://github.com/DEEIX-AI/plinth/pull/58))",
          ],
        },
        {
          heading: "🐛 Fixed",
          bullets: [
            "Draw rounded Linux Wayland window corners and outer border ([#62](https://github.com/DEEIX-AI/plinth/issues/62))",
            "Remove the misleading empty status bar toggle from Appearance settings ([#63](https://github.com/DEEIX-AI/plinth/issues/63))",
            "Prevent IME preedit and overshot scroll typing jitter in live Markdown editing ([#70](https://github.com/DEEIX-AI/plinth/pull/70))",
            "Preserve blank lines inside Markdown lists and fix list blank-line deletion ([#38](https://github.com/DEEIX-AI/plinth/pull/38))",
            "Preserve CRLF/LF line endings, UTF-8 BOM, and read-only file permissions in `plinth-cli` ([#6](https://github.com/DEEIX-AI/plinth/issues/6), [#17](https://github.com/DEEIX-AI/plinth/issues/17))",
            "Enforce `plinth-cli` workspace confinement against relative symlinks, Unix backslash filenames, and non-regular files or named pipes ([#18](https://github.com/DEEIX-AI/plinth/issues/18), [#19](https://github.com/DEEIX-AI/plinth/issues/19), [#20](https://github.com/DEEIX-AI/plinth/issues/20))",
            "Fix `plinth-cli` outline inline fences, option value parsing, and lock timeouts ([#45](https://github.com/DEEIX-AI/plinth/pull/45))",
            "Harden ZIP, EPUB, PDF, SVG, diagram, and fence preview parsers ([#39](https://github.com/DEEIX-AI/plinth/pull/39))",
            "Harden ConPTY buffering/writes, OSC guards, and `SIGCHLD` handling ([#44](https://github.com/DEEIX-AI/plinth/pull/44))",
            "Harden sync/workspace path validation, cursor/keypath safety, and backend VFS handling ([#40](https://github.com/DEEIX-AI/plinth/pull/40))",
            "Fix backup exit data loss, Windows terminal injection, Pandoc deadlock, and preview panics ([#46](https://github.com/DEEIX-AI/plinth/pull/46))",
            "Preserve external edits during background saves of large GB18030 files and fix batch-save lock and regex replacement edge cases ([#53](https://github.com/DEEIX-AI/plinth/pull/53))",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.6`,
    }),
    withFlatBullets({
      version: "0.0.5",
      date: "2026-12-06",
      summary: "",
      sections: [
        {
          heading: "✨ Feature",
          bullets: [
            "Select, drag-reorder, and convert Markdown blocks from gutter handles while preserving line endings and untouched code blocks",
            "Edit YAML properties with nested lists and objects and transfer fields via YAML code blocks",
            "Edit Markdown tables with row and column handles, use WikiLink and slash suggestions, preview math as you type, and view images in a lightbox",
            "Manage cloud folders in Files & Sync (skipping online-only files while indexing and merging non-overlapping edits) with optional Git, GitHub, S3-compatible, or WebDAV sync backends",
            "Import Notion and Feishu exports, Word documents, and Markdown via desktop app or CLI; export PDF, HTML, images, or Markdown bundles with reusable export presets",
          ],
        },
        {
          heading: "⚡ Optimization",
          bullets: [
            "Speed up live previews when editing long Markdown lists",
            "Improve multilingual text shaping and bidirectional layout across the editor and previews",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.5`,
    }),
    withFlatBullets({
      version: "0.0.4",
      date: "2026-12-05",
      summary: "",
      sections: [
        {
          heading: "✨ Feature",
          bullets: [
            "Redesign Theme settings with separate light and dark theme selectors, random theme generation and live preview, custom theme saving, and six built-in themes (three light, three dark)",
          ],
        },
        {
          heading: "⚡ Optimization",
          bullets: [
            "Truncate long home folder card titles at the end instead of the middle ([#7](https://github.com/DEEIX-AI/plinth/issues/7))",
            "Improve secondary text contrast in Quick Open ([#8](https://github.com/DEEIX-AI/plinth/issues/8)) and link contrast in `Plinth Day` ([#10](https://github.com/DEEIX-AI/plinth/issues/10))",
            "Refresh the application icon and update the official website domain",
          ],
        },
        {
          heading: "🐛 Fixed",
          bullets: [
            "Separate reciprocal Mermaid flowchart arrows and align back-edges ([#9](https://github.com/DEEIX-AI/plinth/issues/9))",
            "Restore `Command-P` for Quick Open in the macOS IDEA keymap ([#11](https://github.com/DEEIX-AI/plinth/issues/11))",
            "Keep line edit commands inside fenced code blocks ([#13](https://github.com/DEEIX-AI/plinth/issues/13))",
            "Preserve dollar signs in currency ranges such as `$5–$10` instead of parsing them as inline math ([#14](https://github.com/DEEIX-AI/plinth/issues/14))",
            "Keep multiline plain-text pastes inside a single Markdown table cell ([#15](https://github.com/DEEIX-AI/plinth/issues/15))",
            "Refine task list outdenting (keeping child items under their parent), caret/IME tracking on new blank lines including inside quotes, and literal heading/task markers in focused table cells ([#21](https://github.com/DEEIX-AI/plinth/pull/21))",
            "Add outer spacing between macOS traffic lights and the sidebar toggle",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.4`,
    }),
    withFlatBullets({
      version: "0.0.3",
      date: "2026-12-04",
      summary: "",
      sections: [
        {
          heading: "✨ Feature",
          bullets: [
            "Edit Markdown tables in place: insert and remove rows or columns, sort by column, copy or clear cell ranges, and read rows on demand during keyboard navigation in large tables",
            "Choose a code block language from its badge or while typing the opening fence ([#4](https://github.com/DEEIX-AI/plinth/pull/4))",
            "Add a native macOS menu bar showing active shortcuts, reorganize desktop settings, and add adjustable Markdown letter spacing",
            "Share a workspace write lock between desktop and CLI saves and report the saved revision when CLI attribution metadata fails to save",
            "Update the Sound & Acoustics Lab web demo at `/` (English) and `/zh` (Simplified Chinese) with display pixel-ratio rendering",
          ],
        },
        {
          heading: "⚡ Optimization",
          bullets: [
            "Display table headers and column alignment in note cards and search previews, restore recently visited folders faster, and keep attachment labels stable while previews load",
            "Refine start home layout, icons, and heading separators",
            "Move Agent Connector under Experimental Features and remove the Telegram connector ([#1](https://github.com/DEEIX-AI/plinth/pull/1))",
          ],
        },
        {
          heading: "🐛 Fixed",
          bullets: [
            "Allow opening the outline view for standalone Markdown files ([#5](https://github.com/DEEIX-AI/plinth/pull/5))",
            "Scale images inside Markdown table columns ([#3](https://github.com/DEEIX-AI/plinth/pull/3))",
            "Keep recent note edits visible in search results while the search index updates",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.3`,
    }),
    withFlatBullets({
      version: "0.0.2",
      date: "2026-12-03",
      summary: "",
      sections: [
        {
          heading: "✨ Feature",
          bullets: [
            "Expand live Markdown editing with input rules and incremental parsing on documents with reference links",
            "Add native rendering for 7 Mermaid diagram types and full syntax highlighting inside Markdown code blocks",
            "Add the `.plinth/` workspace specification, character-level AI content attribution UI, Agent settings, and bundled `plinth-cli` in macOS app and DMG packages",
            "Add a performance HUD, default `.md` file association on macOS, hover workspace footer, flat list and outline toggles, and a Settings entry in the sidebar workspace menu",
            "Add the `plinth-web` WebAssembly live canvas showcase",
          ],
        },
        {
          heading: "⚡ Optimization",
          bullets: [
            "Add macOS `CALayer` hardware caret overlay for smoother caret rendering",
            "Remove legacy Git GUI, SSH/WSL, Vim, and hex editor modules to focus on local-first Markdown writing",
          ],
        },
        {
          heading: "🐛 Fixed",
          bullets: [
            "Fix blank-line arrow navigation jumps and list insertion line-joining issues in live Markdown editing",
            "Fix macOS hardware caret Y-axis flip and `wasm32` thread/VFS compatibility issues",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.2`,
    }),
    withFlatBullets({
      version: "0.0.1",
      date: "2026-12-02",
      summary: "Plinth’s first public release is a local-first Markdown workspace for macOS, Linux, and Windows.",
      sections: [
        {
          heading: "✨ Feature",
          bullets: [
            "Open an existing folder and browse notes in the library while keeping files as ordinary Markdown on disk",
            "Write with live formatting, YAML properties, WikiLinks, math, and diagrams",
            "Search note titles and contents, and preview reference files alongside your notes",
          ],
        },
      ],
      releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v0.0.1`,
    }),
  ],
};

function parsePrerelease(raw: string): (string | number)[] {
  const withoutBuild = raw.split("+")[0];
  const dashIdx = withoutBuild.indexOf("-");
  if (dashIdx === -1) return [];
  return withoutBuild
    .slice(dashIdx + 1)
    .split(".")
    .map((part) => (/^\d+$/.test(part) ? Number.parseInt(part, 10) : part));
}

export function compareSemver(a: string, b: string): number {
  const pa = a.split("+")[0].split("-")[0].split(".").map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split("+")[0].split("-")[0].split(".").map((n) => Number.parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }

  const preA = parsePrerelease(a);
  const preB = parsePrerelease(b);
  if (preA.length === 0 && preB.length === 0) return 0;
  if (preA.length === 0) return 1;
  if (preB.length === 0) return -1;

  const preLen = Math.max(preA.length, preB.length);
  for (let i = 0; i < preLen; i++) {
    const idA = preA[i];
    const idB = preB[i];
    if (idA === undefined) return -1;
    if (idB === undefined) return 1;
    if (idA === idB) continue;
    if (typeof idA === "number" && typeof idB === "number") return idA - idB;
    if (typeof idA === "number") return -1;
    if (typeof idB === "number") return 1;
    return idA < idB ? -1 : 1;
  }
  return 0;
}

export function parseChangelogMarkdown(raw: string): ChangelogEntry[] {
  const entries: ChangelogEntry[] = [];
  let current: ChangelogEntry | null = null;
  let activeSection: ChangelogSection | null = null;

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    const headingMatch = /^##\s+([^\s·]+)\s*·\s*(.+)$/.exec(line);
    if (headingMatch) {
      if (current) entries.push(current);
      const version = headingMatch[1].trim();
      if (!STABLE_TAG_RE.test(`v${version}`) && !isWebsitePrerelease(`v${version}`)) {
        current = null;
        activeSection = null;
        continue;
      }
      current = {
        version,
        date: headingMatch[2].trim(),
        summary: "",
        sections: [],
        bullets: [],
        releaseUrl: `${GITHUB_RELEASES_TAG_BASE}/v${version}`,
      };
      activeSection = null;
      continue;
    }

    if (!current || !line) continue;

    const sectionMatch = /^(####?)\s+(.+)$/.exec(line);
    if (sectionMatch) {
      activeSection = { heading: sectionMatch[2].trim(), bullets: [] };
      if (sectionMatch[1] === "####") activeSection.subheading = true;
      current.sections.push(activeSection);
      continue;
    }

    if (line.startsWith("- ")) {
      // Describe file formats and tab behavior directly in the site's archived notes.
      const bullet = line.slice(2).trim()
        .replaceAll("Obsidian Bases", "Bases")
        .replaceAll("Obsidian-style empty New Tab", "empty New Tab")
        .replaceAll("Obsidian 风格空白新建标签", "空白新建标签");
      current.bullets.push(bullet);
      if (activeSection) {
        activeSection.bullets.push(bullet);
      }
      continue;
    }

    const linkMatch = /^\[[^\]]+\]\((https?:\/\/[^)]+)\)$/.exec(line);
    if (linkMatch) {
      current.releaseUrl = linkMatch[1];
      continue;
    }

    if (!activeSection && line.startsWith("> ")) {
      (current.paragraphs ??= []).push(line.slice(2));
    } else if (activeSection) {
      if (activeSection.bullets.length) {
        activeSection = { heading: "", bullets: [] };
        current.sections.push(activeSection);
      }
      (activeSection.paragraphs ??= []).push(line);
    } else if (!current.summary) {
      current.summary = line;
    } else {
      (current.paragraphs ??= []).push(line);
    }
  }

  if (current) entries.push(current);
  return entries;
}

function parseReleaseBodyToChangelog(
  body: string,
  version: string,
  date: string,
  locale: Locale,
  htmlUrl?: string,
  allowEnglishFallback = false,
): ChangelogEntry | null {
  let content = body;
  if (locale === "zh-CN") {
    const zhMatch = /<details>\s*<summary>\s*简体中文更新日志\s*<\/summary>([\s\S]*?)<\/details>/i.exec(body);
    if (zhMatch?.[1]) {
      content = zhMatch[1].trim();
    } else if (allowEnglishFallback) {
      content = content
        .replace(/\n###\s+(?:⏬\s*)?Download[\s\S]*$/i, "")
        .replace(/<details>\s*<summary>\s*简体中文更新日志\s*<\/summary>[\s\S]*?<\/details>/gi, "")
        .trim();
    } else {
      return null;
    }
  } else {
    content = content
      .replace(/\n###\s+(?:⏬\s*)?Download[\s\S]*$/i, "")
      .replace(/<details>\s*<summary>\s*简体中文更新日志\s*<\/summary>[\s\S]*?<\/details>/gi, "")
      .trim();
  }

  if (!content) return null;
  const synthetic = `## ${version} · ${date}\n\n${content}`;
  const parsed = parseChangelogMarkdown(synthetic);
  const entry = parsed[0];
  if (!entry || entry.bullets.length === 0) return null;
  entry.releaseUrl = htmlUrl ?? `${GITHUB_RELEASES_TAG_BASE}/v${version}`;
  return entry;
}

async function fetchReleasesApiChangelog(
  locale: Locale,
  includePrerelease: boolean,
): Promise<ChangelogEntry[] | null> {
  try {
    const items = await getReleaseList();
    const entries: ChangelogEntry[] = [];
    for (const item of items) {
      if (item.draft || !item.tag_name || !item.body) continue;
      if (item.prerelease
        ? !includePrerelease || !isWebsitePrerelease(item.tag_name)
        : !STABLE_TAG_RE.test(item.tag_name)) continue;
      const version = item.tag_name.slice(1);
      const date = item.published_at ? item.published_at.slice(0, 10) : "";
      const parsed = parseReleaseBodyToChangelog(
        item.body,
        version,
        date,
        locale,
        item.html_url,
        Boolean(item.prerelease),
      );
      if (parsed) entries.push(parsed);
    }
    return entries;
  } catch {
    return null;
  }
}

const fetchRemoteChangelog = cacheForBuild(async (filename: string): Promise<ChangelogEntry[] | null> => {
  try {
    const res = await fetchGitHub(`${GITHUB_RAW_BASE}/${filename}`, {
      headers: { "User-Agent": "plinth-site" },
    });
    if (!res.ok) return null;
    const parsed = parseChangelogMarkdown(await res.text());
    return parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
});

export async function getChangelog(
  locale: Locale,
  maxVersion?: string,
  options?: { includePrerelease?: boolean },
): Promise<ChangelogEntry[]> {
  const filename = locale === "zh-CN" ? "docs/changelog/zh-CN.md" : "docs/changelog/en.md";
  // main points at the last signed release, which can predate the archive move.
  const legacy = locale === "zh-CN" ? "CHANGELOG.zh-CN.md" : "CHANGELOG.md";
  const includePrerelease = options?.includePrerelease ?? false;
  const [releaseEntries, remoteArchive] = bundledOnly ? [null, null] : await Promise.all([
    fetchReleasesApiChangelog(locale, includePrerelease),
    fetchRemoteChangelog(filename),
  ]);

  let archiveEntries = bundledOnly ? null : remoteArchive ?? await fetchRemoteChangelog(legacy);
  if (!archiveEntries || releaseEntries === null) {
    const candidatePaths = [
      resolve(process.cwd(), "content", `changelog.${locale}.md`),
      ...[filename, legacy].flatMap((path) => [
        resolve(process.cwd(), "..", path),
        resolve(process.cwd(), path),
        resolve(process.cwd(), "..", "plinth", path),
      ]),
    ];

    for (const filePath of candidatePaths) {
      try {
        const content = readFileSync(filePath, "utf8");
        const parsed = parseChangelogMarkdown(content);
        if (parsed.length > 0) {
          // The signed branch may lack releases which were only announced on GitHub.
          // Preserve those archived entries if the Releases API is unavailable.
          archiveEntries = [...parsed, ...(archiveEntries ?? [])];
          break;
        }
      } catch {
        // Root-directory-isolated deploys fall back cleanly.
      }
    }
  }

  archiveEntries ??= FALLBACK_CHANGELOG[locale];

  const byVersion = new Map<string, ChangelogEntry>();
  for (const entry of archiveEntries) {
    byVersion.set(entry.version, entry);
  }
  for (const entry of releaseEntries ?? []) {
    byVersion.set(entry.version, entry);
  }

  return Array.from(byVersion.values())
    .filter(({ version }) => includePrerelease || STABLE_TAG_RE.test(`v${version}`))
    .filter(({ version }) => !maxVersion || compareSemver(version, maxVersion) <= 0)
    .sort((a, b) => compareSemver(b.version, a.version));
}
