import fontCatalog from "../src/lib/font-catalog.json" with { type: "json" };

// Editorial Print (方案 4) OG image templates (1200×630).
// Warm archival paper (#F3F0EA), classic serif display typography, 1px hairline rules,
// and 100% real Plinth desktop renders — zero gradients, zero pills, zero fake UI mockups.

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ---------- Real Plinth screenshot mapping & exact measured crop metadata ----------
// overview/**/*.webp: 2240×1680 (sidebar divider x=518, editor begins x=520)
// screenshots/{,zh/}*.webp: 2560×1640 (sidebar divider x=502, editor begins x=505; focus & source have no sidebar)

export const ASSET_SPECS = {
  // Overview full-window renders
  "ov-journal-en": { file: "overview/en/journal.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-journal-zh": { file: "overview/zh/journal.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-engineering-en": { file: "overview/en/engineering.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-engineering-zh": { file: "overview/zh/engineering.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-report-en": { file: "overview/en/report.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-report-zh": { file: "overview/zh/report.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-library-en": { file: "overview/en/library.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-library-zh": { file: "overview/zh/library.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-studio-en": { file: "overview/en/studio.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-studio-zh": { file: "overview/zh/studio.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-studio-dark-en": { file: "overview/en-dark/studio.webp", w: 2240, h: 1680, sidebarX: 520 },
  "ov-studio-dark-zh": { file: "overview/zh-dark/studio.webp", w: 2240, h: 1680, sidebarX: 520 },

  // Dedicated app screenshots
  "sc-prose-en": { file: "screenshots/prose.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-prose-zh": { file: "screenshots/zh/prose.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-math-en": { file: "screenshots/math.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-math-zh": { file: "screenshots/zh/math.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-cjk-zh": { file: "screenshots/zh/cjk.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-code-en": { file: "screenshots/code.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-code-zh": { file: "screenshots/zh/code.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-dark-en": { file: "screenshots/dark.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-dark-zh": { file: "screenshots/zh/dark.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-focus-en": { file: "screenshots/focus.webp", w: 2560, h: 1640, sidebarX: 0 },
  "sc-focus-zh": { file: "screenshots/zh/focus.webp", w: 2560, h: 1640, sidebarX: 0 },
  "sc-reference-en": { file: "screenshots/reference.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-reference-zh": { file: "screenshots/zh/reference.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-search-en": { file: "screenshots/search-light.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-search-zh": { file: "screenshots/zh/search-light.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-settings-en": { file: "screenshots/settings.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-settings-zh": { file: "screenshots/zh/settings.webp", w: 2560, h: 1640, sidebarX: 505 },
  "sc-source-en": { file: "screenshots/source.webp", w: 2560, h: 1640, sidebarX: 0 },
  "sc-source-zh": { file: "screenshots/zh/source.webp", w: 2560, h: 1640, sidebarX: 0 },
};

// Render a real Plinth screenshot inside a crisp framed container.
// Uses exact natural pixel aspect ratio and measured sidebarX so there are zero sliced letters and zero white gaps.
function renderWindowImg(assetKey, { boxW, boxH, cropSidebar = false, topShiftPx = 0, imgScale = 1, objectPos = "left top" }) {
  const spec = ASSET_SPECS[assetKey];
  if (!spec) throw new Error(`Unknown OG asset key: ${assetKey}`);

  if (!cropSidebar || spec.sidebarX === 0) {
    return `<img data-asset="${assetKey}" style="width:100%; height:100%; display:block; object-fit:cover; object-position:${objectPos};" />`;
  }

  // Scale full image so the visible editor pane fills both boxW and boxH cleanly without bottom gaps.
  const editorRatio = (spec.w - spec.sidebarX) / spec.w;
  const minWForWidth = boxW / editorRatio;
  const minWForHeight = (boxH + Math.max(0, topShiftPx)) * (spec.w / spec.h);
  const fullW = Math.ceil(Math.max(minWForWidth, minWForHeight) * imgScale);
  const leftPx = -Math.round((spec.sidebarX / spec.w) * fullW);
  const topPx = -Math.round(topShiftPx);

  return `<img data-asset="${assetKey}" style="position:absolute; left:${leftPx}px; top:${topPx}px; width:${fullW}px; height:auto; display:block;" />`;
}

// ---------- Shell HTML with embedded Geist Variable fonts + Editorial Print CSS ----------

export function buildShellDocument({ geistLatinB64, geistExtB64, geistMonoB64 }) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
@font-face {
  font-family: "Geist";
  font-style: normal;
  font-weight: 100 900;
  font-display: block;
  src: url(data:font/woff2;base64,${geistExtB64}) format("woff2");
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
@font-face {
  font-family: "Geist";
  font-style: normal;
  font-weight: 100 900;
  font-display: block;
  src: url(data:font/woff2;base64,${geistLatinB64}) format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
@font-face {
  font-family: "Geist Mono";
  font-style: normal;
  font-weight: 100 900;
  font-display: block;
  src: url(data:font/woff2;base64,${geistMonoB64}) format("woff2");
}

:root {
  --paper: #F3F0EA;
  --paper-elevated: #FAF8F4;
  --ink: #161514;
  --body: #5C5852;
  --meta: #6D6860;
  --line: rgba(22, 21, 20, 0.12);
  --rule: rgba(22, 21, 20, 0.36);
  --shadow: 0 24px 58px rgba(42, 35, 24, 0.12), 0 4px 12px rgba(42, 35, 24, 0.06);
  --shadow-front: 0 28px 64px rgba(20, 18, 16, 0.22), 0 6px 16px rgba(20, 18, 16, 0.10);
  --font-sans: "Geist", "PingFang SC", "Hiragino Sans GB", -apple-system, sans-serif;
  --font-mono: "Geist Mono", "SF Mono", "PingFang SC", monospace;
  --font-serif-en: Georgia, "Iowan Old Style", "Times New Roman", serif;
  --font-serif-zh: "Songti SC", "STSong", "Hiragino Mincho ProN", Georgia, serif;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 1200px;
  height: 630px;
  overflow: hidden;
  background: var(--paper);
  color: var(--ink);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.canvas {
  position: relative;
  width: 1200px;
  height: 630px;
  overflow: hidden;
  background: var(--paper);
}

.logo {
  position: absolute;
  left: 64px;
  top: 56px;
}
.logo svg {
  height: 28px;
  width: auto;
  display: block;
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--meta);
  margin-bottom: 18px;
}
.eyebrow.zh {
  font-family: var(--font-sans);
  font-size: 12.5px;
  letter-spacing: 0.04em;
  text-transform: none;
}

.serif-en {
  font-family: var(--font-serif-en);
  font-weight: 400;
  letter-spacing: -0.025em;
  color: var(--ink);
}
.serif-zh {
  font-family: var(--font-serif-zh);
  font-weight: 700;
  letter-spacing: 0;
  color: var(--ink);
}

.rule {
  width: 36px;
  height: 1px;
  background: var(--rule);
  margin: 24px 0 20px;
}

.lead {
  font-size: 16.5px;
  line-height: 1.6;
  color: var(--body);
  max-width: 382px;
}

.foot {
  position: absolute;
  left: 64px;
  bottom: 52px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: var(--meta);
}
.foot .mono { font-family: var(--font-mono); }
.foot .dot { opacity: 0.4; }

.window {
  position: absolute;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  background: #ffffff;
}
.window.dark {
  background: #1c1d20;
  border-color: rgba(255, 255, 255, 0.14);
  box-shadow: var(--shadow-front);
}

.doc-title {
  text-wrap: balance;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.doc-excerpt {
  font-size: 16.5px;
  line-height: 1.6;
  color: var(--body);
  max-width: 420px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Editorial printed table of contents (docs overview) */
.toc-sheet {
  position: absolute;
  left: 556px;
  top: 64px;
  width: 580px;
  background: var(--paper-elevated);
  border: 1px solid var(--line);
  border-radius: 10px;
  box-shadow: var(--shadow);
  padding: 24px 30px;
}
.toc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(22, 21, 20, 0.16);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--meta);
}
.toc-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 15px 0;
  border-bottom: 1px solid rgba(22, 21, 20, 0.08);
}
.toc-row:last-child { border-bottom: none; padding-bottom: 4px; }
.toc-left { display: flex; align-items: baseline; gap: 18px; }
.toc-num {
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--meta);
  width: 24px;
}
.toc-name {
  font-size: 20px;
  color: var(--ink);
}
.toc-cnt {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--meta);
}
</style>
</head>
<body><div id="root"></div></body>
</html>`;
}

// ---------- 1. Home (exact approved 方案 4) ----------

export function renderHomeHtml(lang, { logoSvg }) {
  const isZh = lang === "zh";
  const assetKey = isZh ? "ov-journal-zh" : "ov-journal-en";
  return `<div class="canvas">
  <div class="logo">${logoSvg}</div>

  <div style="position:absolute; left:64px; top:188px; width:426px;">
    <h1 class="${isZh ? "serif-zh" : "serif-en"}" style="font-size:${isZh ? "50px" : "58px"}; line-height:${isZh ? "1.2" : "1.05"};">
      ${isZh ? `Markdown，<br/>边写边排版。` : `Markdown,<br/><em>typeset</em> as<br/>you type.`}
    </h1>
    <div class="rule"></div>
    <p class="lead">${
      isZh
        ? "用纯文本写下长文与笔记，在本地文件夹里保持长久可读。"
        : "Write long drafts in plain .md files, typeset natively without a browser engine."
    }</p>
  </div>

  <div class="foot">
    <span class="mono">plinthwrite.com</span>
    <span class="dot">·</span>
    <span>macOS / Windows / Linux</span>
  </div>

  <div class="window" style="left:540px; top:60px; width:756px; height:567px;">
    ${renderWindowImg(assetKey, { boxW: 756, boxH: 567, cropSidebar: false })}
  </div>
</div>`;
}

// ---------- 2. Core Site Sections ----------

export function renderSectionHtml(section, lang, { logoSvg }, { version }) {
  const isZh = lang === "zh";

  if (section === "theme-builder") {
    const lightKey = isZh ? "ov-studio-zh" : "ov-studio-en";
    const darkKey = isZh ? "ov-studio-dark-zh" : "ov-studio-dark-en";
    return `<div class="canvas">
  <div class="logo">${logoSvg}</div>

  <div style="position:absolute; left:64px; top:166px; width:426px;">
    <div class="eyebrow ${isZh ? "zh" : ""}">${isZh ? "主题配色工坊" : "THEME BUILDER"}</div>
    <h1 class="${isZh ? "serif-zh" : "serif-en"}" style="font-size:${isZh ? "48px" : "54px"}; line-height:${isZh ? "1.2" : "1.06"};">
      ${isZh ? `Plinth<br/>主题配色工坊。` : `<em>Theme Builder</em><br/>for Plinth.`}
    </h1>
    <div class="rule"></div>
    <p class="lead">${
      isZh
        ? `从 ${fontCatalog.length} 款精选字体中挑选搭配，在浏览器中实时预览，导出 theme.toml。`
        : `Choose from ${fontCatalog.length} curated fonts, preview your theme in the browser and export theme.toml.`
    }</p>
  </div>

  <div class="foot">
    <span class="mono">plinthwrite.com/theme-builder</span>
  </div>

  <div class="window" style="left:538px; top:56px; width:560px; height:420px;">
    ${renderWindowImg(lightKey, { boxW: 560, boxH: 420, cropSidebar: true })}
  </div>

  <div class="window dark" style="left:650px; top:188px; width:596px; height:447px;">
    ${renderWindowImg(darkKey, { boxW: 596, boxH: 447, cropSidebar: true })}
  </div>
</div>`;
  }

  const meta = {
    downloads: {
      eyebrow: isZh ? `发行版 · v${version}` : `RELEASES · v${version}`,
      title: isZh ? `下载 Plinth。` : `Download<br/><em>Plinth.</em>`,
      lead: isZh
        ? "支持 macOS、Windows 与 Linux 原生安装包，提供稳定版与测试版通道及 SHA-256 校验。"
        : "Native installers for macOS, Windows, and Linux with Stable and Beta channels and SHA-256 checksums.",
      foot: isZh ? "plinthwrite.com/zh/downloads" : "plinthwrite.com/downloads",
      assetKey: isZh ? "ov-engineering-zh" : "ov-engineering-en",
      cropSidebar: false,
      topShiftPx: 0,
      boxW: 756,
      boxH: 567,
      left: 540,
      top: 60,
    },

    themes: {
      eyebrow: isZh ? "主题画廊" : "THEME GALLERY",
      title: isZh ? "给文字换一张纸。" : "A new page<br/>for your writing.",
      lead: isZh ? "预览 Plinth 写作主题，或在主题工坊设计自己的配色和排版。" : "Preview Plinth themes or design your own in Theme Builder.",
      foot: isZh ? "plinthwrite.com/zh/themes" : "plinthwrite.com/themes",
      assetKey: isZh ? "sc-source-zh" : "sc-source-en",
      cropSidebar: true,
      topShiftPx: 0,
      boxW: 720,
      boxH: 567,
      left: 548,
      top: 60,
    },
    extensions: {
      eyebrow: isZh ? "扩展与语言包" : "EXTENSIONS",
      title: isZh ? `主题、图标与<br/>界面语言包。` : `Themes, icons &amp;<br/><em>language packs.</em>`,
      lead: isZh
        ? "浏览官方与社区扩展包，仅需 JSON 与 TOML 即可编写，全部经 SHA-256 校验。"
        : "Browse official and community extensions built with JSON and TOML — verified by SHA-256.",
      foot: isZh ? "plinthwrite.com/zh/extensions" : "plinthwrite.com/extensions",
      assetKey: isZh ? "sc-settings-zh" : "sc-settings-en",
      cropSidebar: true,
      topShiftPx: 0,
      boxW: 720,
      boxH: 567,
      left: 548,
      top: 60,
    },
    privacy: {
      eyebrow: isZh ? "隐私与本机存储" : "PRIVACY & STORAGE",
      title: isZh ? `你的笔记，<br/>只留在本地。` : `Your notes stay<br/><em>on your disk.</em>`,
      lead: isZh
        ? "无需账号，断网也能写作。每日使用统计不包含笔记内容，可在设置中关闭。"
        : "Write offline without an account. Daily usage reports exclude note content. Turn them off in Settings.",
      foot: isZh ? "plinthwrite.com/zh/privacy" : "plinthwrite.com/privacy",
      assetKey: isZh ? "sc-source-zh" : "sc-source-en",
      cropSidebar: false,
      topShiftPx: 0,
      boxW: 756,
      boxH: 567,
      left: 540,
      top: 60,
    },
  }[section];

  return `<div class="canvas">
  <div class="logo">${logoSvg}</div>

  <div style="position:absolute; left:64px; top:166px; width:434px;">
    <div class="eyebrow ${isZh ? "zh" : ""}">${esc(meta.eyebrow)}</div>
    <h1 class="${isZh ? "serif-zh" : "serif-en"}" style="font-size:${isZh ? "48px" : section === "extensions" ? "50px" : "56px"}; line-height:${isZh ? "1.2" : "1.06"};">
      ${meta.title}
    </h1>
    <div class="rule"></div>
    <p class="lead">${meta.lead}</p>
  </div>

  <div class="foot">
    <span class="mono">${esc(meta.foot)}</span>
  </div>

  <div class="window" style="left:${meta.left}px; top:${meta.top}px; width:${meta.boxW}px; height:${meta.boxH}px;">
    ${renderWindowImg(meta.assetKey, {
      boxW: meta.boxW,
      boxH: meta.boxH,
      cropSidebar: meta.cropSidebar,
      topShiftPx: meta.topShiftPx,
    })}
  </div>
</div>`;
}

// ---------- 3. Docs Overview (Editorial Printed Table of Contents) ----------

export function renderDocsIndexHtml(lang, { logoSvg }, { version, sections, totalDocs }) {
  const isZh = lang === "zh";
  const locale = isZh ? "zh-CN" : "en";

  const rows = sections
    .map((sec, idx) => {
      const num = String(idx + 1).padStart(2, "0");
      return `<div class="toc-row">
        <div class="toc-left">
          <span class="toc-num">${num}</span>
          <span class="toc-name ${isZh ? "serif-zh" : "serif-en"}">${esc(sec.title[locale])}</span>
        </div>
        <span class="toc-cnt">${sec.count}</span>
      </div>`;
    })
    .join("\n");

  return `<div class="canvas">
  <div class="logo">${logoSvg}</div>

  <div style="position:absolute; left:64px; top:166px; width:440px;">
    <div class="eyebrow ${isZh ? "zh" : ""}">${isZh ? `官方文档 · v${esc(version)}` : `DOCUMENTATION · v${esc(version)}`}</div>
    <h1 class="${isZh ? "serif-zh" : "serif-en"}" style="font-size:${isZh ? "50px" : "56px"}; line-height:${isZh ? "1.2" : "1.06"};">
      ${isZh ? `Plinth<br/>使用文档。` : `Plinth<br/><em>Documentation.</em>`}
    </h1>
    <div class="rule"></div>
    <p class="lead">${
      isZh
        ? `共 ${totalDocs} 篇指南，涵盖安装上手、实时排版、工作区管理、主题定制与扩展开发。`
        : `${totalDocs} guides covering installation, live formatting, workspaces, themes, and extensions.`
    }</p>
  </div>

  <div class="foot">
    <span class="mono">plinthwrite.com/docs</span>
    <span class="dot">·</span>
    <span class="mono">v${esc(version)}</span>
  </div>

  <div class="toc-sheet">
    <div class="toc-head">
      <span>${isZh ? "章节目录" : "Contents"}</span>
      <span>${isZh ? `${totalDocs} 篇` : `${totalDocs} guides`}</span>
    </div>
    ${rows}
  </div>
</div>`;
}

// ---------- 4. Per-Doc Card (Editorial Serif + Topic-Matched Real Plinth Render) ----------

export function pickDocAsset(slugKey, sectionId, lang) {
  const isZh = lang === "zh";
  const suff = isZh ? "zh" : "en";

  if (slugKey === "writing/math" || slugKey === "writing/diagrams-and-code") {
    return { assetKey: `sc-math-${suff}`, topShiftPx: 145 };
  }
  if (slugKey === "writing/cjk-and-spellcheck" || slugKey === "writing/tables") {
    return isZh
      ? { assetKey: "sc-cjk-zh", topShiftPx: 0 }
      : { assetKey: "sc-prose-en", topShiftPx: 0 };
  }
  if (slugKey === "writing/live-preview" || slugKey === "writing/front-matter") {
    return { assetKey: `sc-source-${suff}`, topShiftPx: 0 };
  }
  if (slugKey === "writing/writing-modes") {
    return { assetKey: `sc-focus-${suff}`, topShiftPx: 0 };
  }
  if (sectionId === "writing") {
    return { assetKey: `sc-prose-${suff}`, topShiftPx: 0 };
  }
  if (sectionId === "getting-started") {
    return { assetKey: `ov-journal-${suff}`, topShiftPx: 0 };
  }
  if (slugKey === "interface/command-palette" || slugKey === "workspace/search-and-replace") {
    return { assetKey: `sc-search-${suff}`, topShiftPx: 0 };
  }
  if (sectionId === "interface") {
    return { assetKey: `ov-report-${suff}`, topShiftPx: 0 };
  }
  if (slugKey === "workspace/file-previews") {
    return { assetKey: `sc-reference-${suff}`, topShiftPx: 0 };
  }
  if (sectionId === "workspace") {
    return { assetKey: `ov-library-${suff}`, topShiftPx: 0 };
  }
  if (slugKey === "customization/themes-and-typography") {
    return { assetKey: `sc-dark-${suff}`, topShiftPx: 0 };
  }
  if (sectionId === "customization") {
    return { assetKey: `sc-settings-${suff}`, topShiftPx: 0 };
  }
  if (sectionId === "guides") {
    return { assetKey: `ov-engineering-${suff}`, topShiftPx: 0 };
  }
  if (
    slugKey === "developers/custom-themes" ||
    slugKey === "developers/theme-tokens" ||
    slugKey === "developers/contributes/themes"
  ) {
    return { assetKey: `ov-studio-dark-${suff}`, topShiftPx: 0 };
  }
  if (sectionId === "developers") {
    return { assetKey: `sc-code-${suff}`, topShiftPx: 0 };
  }
  return { assetKey: `ov-journal-${suff}`, topShiftPx: 0 };
}

export function renderDocPageHtml(
  { locale, sectionId, sectionIndex, sectionTitle, subgroupTitle, slugKey, title, excerpt, route },
  { logoSvg },
) {
  const isZh = locale === "zh-CN";
  const lang = isZh ? "zh" : "en";
  const numStr = String(sectionIndex).padStart(2, "0");
  const eyebrow = subgroupTitle
    ? `${numStr} / ${sectionTitle} / ${subgroupTitle}`
    : `${numStr} / ${sectionTitle}`;

  // Adaptive serif size so both short ("Math") and long titles feel balanced in 1–3 lines
  const len = [...title].length;
  let titleSize;
  if (isZh) {
    titleSize = len <= 8 ? 50 : len <= 16 ? 42 : 36;
  } else {
    titleSize = len <= 12 ? 56 : len <= 28 ? 46 : 38;
  }

  const { assetKey, topShiftPx } = pickDocAsset(slugKey, sectionId, lang);
  const spec = ASSET_SPECS[assetKey];
  const isDark = assetKey.includes("-dark-") || assetKey.startsWith("sc-dark-");
  const boxW = 696;
  const boxH = 580;

  return `<div class="canvas">
  <div class="logo">${logoSvg}</div>

  <div style="position:absolute; left:64px; top:166px; width:458px;">
    <div class="eyebrow ${isZh ? "zh" : ""}">${esc(eyebrow)}</div>
    <h1 class="doc-title ${isZh ? "serif-zh" : "serif-en"}" style="font-size:${titleSize}px; line-height:${isZh ? "1.22" : "1.08"};">${esc(title)}</h1>
    <div class="rule"></div>
    <p class="doc-excerpt">${esc(excerpt)}</p>
  </div>

  <div class="foot">
    <span class="mono">${esc(route)}</span>
  </div>

  <div class="window ${isDark ? "dark" : ""}" style="left:568px; top:64px; width:${boxW}px; height:${boxH}px;">
    ${renderWindowImg(assetKey, {
      boxW,
      boxH,
      cropSidebar: spec.sidebarX > 0,
      topShiftPx,
    })}
  </div>
</div>`;
}
