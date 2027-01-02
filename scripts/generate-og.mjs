// Build-time OG image generator (1200x630 PNG) using headless Chrome CDP + Editorial Print templates.
// Usage: node --experimental-strip-types scripts/generate-og.mjs [--sync-public] [--only <substr>]
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  DOCS_SECTIONS,
  getAllDocEntries,
  getDocBySlug,
  getSectionItems,
} from "../src/lib/docs/manifest.ts";
import { documentationVersion } from "../src/lib/releases.ts";
import {
  ASSET_SPECS,
  buildShellDocument,
  renderDocPageHtml,
  renderDocsIndexHtml,
  renderHomeHtml,
  renderSectionHtml,
} from "./og-templates.mjs";

const SITE_ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(SITE_ROOT, "out");
const PUBLIC_DIR = path.join(SITE_ROOT, "public");
const CONTENT_DOCS_DIR = path.join(SITE_ROOT, "content", "docs");

const args = process.argv.slice(2);
const syncPublic = args.includes("--sync-public");
const onlyIdx = args.indexOf("--only");
const onlyFilter = onlyIdx >= 0 ? (args[onlyIdx + 1] ?? "") : "";

// ---------- Chrome detection & minimal CDP client ----------

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);

  for (const bin of candidates) {
    if (existsSync(bin)) return bin;
  }
  throw new Error(
    "Could not find Chrome/Chromium binary. Set CHROME_PATH to your Chrome executable.",
  );
}

async function launchChrome(chromePath, userDataDir) {
  const proc = spawn(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--hide-scrollbars",
      "--mute-audio",
      "--window-size=1200,630",
      "--remote-debugging-port=0",
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: ["ignore", "pipe", "pipe"] },
  );

  const port = await new Promise((resolve, reject) => {
    let stderr = "";
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for Chrome DevTools endpoint.\n${stderr}`));
    }, 10000);

    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
      const match = stderr.match(/ws:\/\/127\.0\.0\.1:(\d+)\/devtools\/browser\/[^\s]+/);
      if (match) {
        clearTimeout(timer);
        resolve(Number(match[1]));
      }
    });
    proc.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited prematurely with code ${code}.\n${stderr}`));
    });
  });

  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === "page") ?? targets[0];
  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error("Could not locate page WebSocket debugger URL.");
  }

  return { proc, wsUrl: pageTarget.webSocketDebuggerUrl };
}

async function connectCdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();

  ws.addEventListener("message", (event) => {
    const msg = JSON.parse(String(event.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  return { ws, send };
}

// ---------- Markdown excerpt extraction ----------

function stripInlineMarkdown(raw) {
  return raw
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractDocExcerpt(markdown, locale) {
  let src = markdown.replace(/\r\n/g, "\n");
  if (src.startsWith("---\n")) {
    const end = src.indexOf("\n---\n", 4);
    if (end !== -1) src = src.slice(end + 5);
  }

  const lines = src.split("\n");
  let inCode = false;
  const paragraphs = [];
  let buf = [];

  const flush = () => {
    if (buf.length === 0) return;
    const text = stripInlineMarkdown(buf.join(" "));
    buf = [];
    if (text && text.length >= 12) paragraphs.push(text);
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line.startsWith("```") || line.startsWith("~~~")) {
      flush();
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    if (!line) {
      flush();
      continue;
    }
    if (
      line.startsWith("#") ||
      line.startsWith(">") ||
      line.startsWith("|") ||
      line.startsWith("---") ||
      line.startsWith("***") ||
      line.startsWith("- ") ||
      line.startsWith("* ") ||
      /^\d+\.\s/.test(line) ||
      /^!\[.*\]\(.*\)$/.test(line) ||
      line.startsWith("<")
    ) {
      flush();
      continue;
    }
    buf.push(line);
  }
  flush();

  if (paragraphs.length > 0) return paragraphs[0];
  return locale === "zh-CN" ? "Plinth 官方使用文档指南。" : "Official Plinth documentation guide.";
}

async function writePng(relPath, buffer) {
  const fullPath = path.join(OUT_DIR, relPath);
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, buffer);
}

// ---------- Main pipeline ----------

async function main() {
  const t0 = Date.now();
  const shouldRender = (relPath) => !onlyFilter || relPath.includes(onlyFilter);

  const [logoSvg, geistLatinBuf, geistExtBuf, geistMonoBuf] = await Promise.all([
    readFile(path.join(PUBLIC_DIR, "plinth.svg"), "utf8"),
    readFile(
      path.join(
        SITE_ROOT,
        "node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
      ),
    ),
    readFile(
      path.join(
        SITE_ROOT,
        "node_modules/@fontsource-variable/geist/files/geist-latin-ext-wght-normal.woff2",
      ),
    ),
    readFile(
      path.join(
        SITE_ROOT,
        "node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2",
      ),
    ),
  ]);

  const shellHtml = buildShellDocument({
    geistLatinB64: geistLatinBuf.toString("base64"),
    geistExtB64: geistExtBuf.toString("base64"),
    geistMonoB64: geistMonoBuf.toString("base64"),
  });

  // Collect all render jobs before launching Chrome
  const jobs = [];

  // 1. Home cards
  for (const lang of ["en", "zh"]) {
    const rel = `og-${lang}.png`;
    if (shouldRender(rel)) {
      jobs.push({ rel, html: renderHomeHtml(lang, { logoSvg }), syncHome: syncPublic });
    }
  }

  // 2. Core site section cards
  for (const section of ["downloads", "extensions", "themes", "privacy", "theme-builder"]) {
    for (const lang of ["en", "zh"]) {
      const rel = `og/${section}-${lang}.png`;
      if (shouldRender(rel)) {
        jobs.push({
          rel,
          html: renderSectionHtml(section, lang, { logoSvg }, { version: documentationVersion }),
        });
      }
    }
  }

  // 3. Docs overview cards
  const allDocEntries = getAllDocEntries("stable");
  const sectionSummaries = DOCS_SECTIONS.map((sec) => ({
    title: sec.title,
    count: getSectionItems(sec).length,
  }));
  for (const lang of ["en", "zh"]) {
    const rel = `og/docs/${lang}/index.png`;
    if (shouldRender(rel)) {
      jobs.push({
        rel,
        html: renderDocsIndexHtml(
          lang,
          { logoSvg },
          {
            version: documentationVersion,
            sections: sectionSummaries,
            totalDocs: allDocEntries.length,
          },
        ),
      });
    }
  }

  // 4. Per-doc cards
  const docEntries = allDocEntries.filter((e) => e.slug.length > 0);
  for (const entry of docEntries) {
    const info = getDocBySlug(entry.slug, "stable");
    const sectionId = info?.section?.id ?? "getting-started";
    const sectionIndex = Math.max(
      1,
      DOCS_SECTIONS.findIndex((s) => s.id === sectionId) + 1,
    );
    const slugKey = entry.slug.join("/");

    for (const locale of ["en", "zh-CN"]) {
      const lang = locale === "zh-CN" ? "zh" : "en";
      const rel = `og/docs/${lang}/${slugKey}.png`;
      if (!shouldRender(rel)) continue;

      const mdPath = path.join(CONTENT_DOCS_DIR, lang, entry.sourcePath);
      const md = await readFile(mdPath, "utf8");
      const excerpt = extractDocExcerpt(md, locale);
      const route = `${locale === "zh-CN" ? "/zh/docs" : "/docs"}/${slugKey}`;

      jobs.push({
        rel,
        html: renderDocPageHtml(
          {
            locale,
            sectionId,
            sectionIndex,
            sectionTitle: info?.section?.title[locale] ?? (locale === "zh-CN" ? "文档" : "Docs"),
            subgroupTitle: info?.subgroup?.title[locale] ?? null,
            slugKey,
            title: entry.title[locale],
            excerpt,
            route,
          },
          { logoSvg },
        ),
      });
    }
  }

  if (jobs.length === 0) {
    console.log("No OG images matched filter.");
    return;
  }

  // Remove stale section/doc OG images from previous manifests on full rebuilds.
  if (!onlyFilter) {
    await rm(path.join(OUT_DIR, "og"), { recursive: true, force: true });
  }

  // Find only the real screenshot assets referenced by this batch
  const usedAssetKeys = new Set();
  for (const job of jobs) {
    for (const m of job.html.matchAll(/data-asset="([^"]+)"/g)) {
      usedAssetKeys.add(m[1]);
    }
  }

  const chromePath = findChromeExecutable();
  const userDataDir = await mkdtemp(path.join(os.tmpdir(), "plinth-og-"));
  let proc = null;
  let ws = null;

  try {
    const launched = await launchChrome(chromePath, userDataDir);
    proc = launched.proc;
    const cdp = await connectCdp(launched.wsUrl);
    ws = cdp.ws;
    const { send } = cdp;

    await send("Page.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1200,
      height: 630,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const { frameTree } = await send("Page.getFrameTree");
    await send("Page.setDocumentContent", {
      frameId: frameTree.frame.id,
      html: shellHtml,
    });
    await send("Runtime.evaluate", {
      expression: "document.fonts.ready.then(() => { window.__OG_ASSETS = {}; return true; })",
      awaitPromise: true,
    });

    // Inject each referenced real Plinth screenshot ONCE into window.__OG_ASSETS
    for (const key of usedAssetKeys) {
      const spec = ASSET_SPECS[key];
      const buf = await readFile(path.join(PUBLIC_DIR, spec.file));
      const uri = `data:image/webp;base64,${buf.toString("base64")}`;
      await send("Runtime.evaluate", {
        expression: `window.__OG_ASSETS[${JSON.stringify(key)}] = ${JSON.stringify(uri)};`,
      });
    }

    for (const job of jobs) {
      await send("Runtime.evaluate", {
        expression: `(() => {
          const root = document.getElementById("root");
          root.innerHTML = ${JSON.stringify(job.html)};
          const imgs = [...root.querySelectorAll("img[data-asset]")];
          return Promise.all(imgs.map((img) => {
            img.src = window.__OG_ASSETS[img.getAttribute("data-asset")];
            return img.decode ? img.decode().catch(() => null) : (img.complete ? null : new Promise(r => { img.onload = r; img.onerror = r; }));
          })).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
        })()`,
        awaitPromise: true,
      });

      const { data } = await send("Page.captureScreenshot", {
        format: "png",
        fromSurface: true,
      });
      await writePng(job.rel, Buffer.from(data, "base64"));
      if (job.syncHome) {
        await copyFile(path.join(OUT_DIR, job.rel), path.join(PUBLIC_DIR, job.rel));
      }
    }
  } finally {
    if (ws) ws.close();
    if (proc && proc.exitCode === null) {
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          proc.kill("SIGKILL");
          resolve();
        }, 3000);
        proc.once("exit", () => {
          clearTimeout(timer);
          resolve();
        });
        proc.kill("SIGTERM");
      });
    }
    // Chrome helpers can inherit these pipes and keep Node alive after the browser exits.
    proc?.stdout?.destroy();
    proc?.stderr?.destroy();
    try {
      await rm(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {
      // Ignore harmless OS temp-directory cleanup races after Chrome exits.
    }
  }

  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(
    `Generated ${jobs.length} OG image${jobs.length === 1 ? "" : "s"} in ${elapsed}s${syncPublic ? " (synced home cards to public/)" : ""}.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
