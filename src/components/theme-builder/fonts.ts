import { fontCatalog, type FontEntry } from "@/lib/font-catalog";
import rawSources from "@/lib/theme-builder-font-sources.json";
import type { BuilderLocale } from "./types";
import type {
  ThemeBuilderWasmInstance,
  ThemeBuilderWasmModule,
} from "./WasmPreviewCanvas";

export interface FontSourceInfo {
  kind: "direct" | "archive";
  primaryUrl?: string;
  fallbackUrl?: string;
  archiveUrl?: string;
  member?: string;
  sha256: string;
}

const FONT_SOURCES = rawSources as Record<string, FontSourceInfo>;
const CACHE_NAME = "plinth-theme-builder-fonts-v1";
const CACHE_META_PREFIX = "https://plinth.local/font-cache/";

const CJK_LANGS = new Set(["simplified", "traditional", "hongkong", "japanese", "korean"]);

export const BUILTIN_FONT_IDS = new Set(["inter", "jetbrains-mono", "noto-sans-sc"]);

const BUILTIN_ALIASES: Record<string, string[]> = {
  geist: ["Geist Sans"],
  "noto-sans-sc": ["PingFang SC", "Noto Sans CJK SC", "Source Han Sans SC"],
  "noto-serif-sc": ["Songti SC", "Noto Serif CJK SC", "Source Han Serif SC"],
  pretendard: ["Pretendard"],
  "m-plus-1": ["M PLUS 1p"],
};

export interface FontPairingPreset {
  id: string;
  labelEn: string;
  labelZh: string;
  ui: string;
  body: string;
  bodyCjk: string;
  heading: string;
  headingCjk: string;
  mono: string;
}

export const FONT_PAIRINGS: readonly FontPairingPreset[] = [
  {
    id: "modern",
    labelEn: "Modern Clean",
    labelZh: "现代清爽",
    ui: "Inter",
    body: "Inter",
    bodyCjk: "Noto Sans SC",
    heading: "Geist",
    headingCjk: "Noto Sans SC",
    mono: "JetBrains Mono",
  },
  {
    id: "editorial",
    labelEn: "Editorial Serif",
    labelZh: "报刊衬线",
    ui: "Inter",
    body: "PT Serif",
    bodyCjk: "Noto Sans SC",
    heading: "Lora",
    headingCjk: "Noto Sans SC",
    mono: "IBM Plex Mono",
  },
  {
    id: "cjk-serif",
    labelEn: "Songti Book",
    labelZh: "书刊宋韵",
    ui: "Inter",
    body: "Lora",
    bodyCjk: "Noto Serif SC",
    heading: "Lora",
    headingCjk: "Noto Serif SC",
    mono: "Fira Code",
  },
  {
    id: "technical",
    labelEn: "Technical Mono",
    labelZh: "工程极客",
    ui: "Geist",
    body: "IBM Plex Sans",
    bodyCjk: "Noto Sans SC",
    heading: "Geist",
    headingCjk: "Noto Sans SC",
    mono: "Geist Mono",
  },
];

export type FontDownloadState = "builtin" | "loaded" | "cached" | "direct" | "archive";

export interface CachedFontInfo {
  id: string;
  family: string;
  bytes: number;
  monospace: boolean;
  serif: boolean;
  cjk: boolean;
}

const loadedFamilies = new Set<string>(["Inter", "JetBrains Mono", "Noto Sans SC"]);
const cachedIds = new Set<string>();
const cachedBytes = new Map<string, number>();
const inflight = new Map<string, Promise<boolean>>();

const LOCALE_FALLBACK_FONT_ID: Partial<Record<BuilderLocale, string>> = {
  ja: "m-plus-1",
  ko: "nanumgothic",
  "zh-TW": "noto-sans-tc",
};

interface StandaloneLocaleFallback {
  cacheId: string;
  family: string;
  bytes: number;
  urls: readonly string[];
  monospace: boolean;
  serif: boolean;
  cjk: boolean;
}

const STANDALONE_LOCALE_FALLBACKS: Partial<Record<BuilderLocale, StandaloneLocaleFallback>> = {
  hi: {
    cacheId: "locale.noto-sans-devanagari",
    family: "Noto Sans Devanagari",
    bytes: 215028,
    urls: [
      "/wasm/fonts/NotoSansDevanagari-Regular.ttf",
      "https://fonts.gstatic.com/s/notosansdevanagari/v33/TuGoUUFzXI5FBtUq5a8bjKYTZjtRU6Sgv3NaV_SNmI0b8QQCQmHn6B2OHjbL_08AlXQly-A.ttf",
    ],
    monospace: false,
    serif: false,
    cjk: false,
  },
};

interface ResolvedLocaleFallback {
  cacheId: string;
  family: string;
  bytes: number;
  urls: string[];
  monospace: boolean;
  serif: boolean;
  cjk: boolean;
}

function resolveLocaleFallback(locale: BuilderLocale): ResolvedLocaleFallback | null {
  const standalone = STANDALONE_LOCALE_FALLBACKS[locale];
  if (standalone) {
    return {
      ...standalone,
      urls: [...standalone.urls],
    };
  }
  const fontId = LOCALE_FALLBACK_FONT_ID[locale];
  if (!fontId) return null;
  const entry = fontCatalog.find((f) => f.id === fontId);
  if (!entry) return null;
  const src = FONT_SOURCES[entry.id];
  const urls =
    src && src.kind === "direct"
      ? [src.primaryUrl, src.fallbackUrl].filter((u): u is string => Boolean(u))
      : [];
  return {
    cacheId: entry.id,
    family: entry.family,
    bytes: entry.bytes,
    urls,
    monospace: entry.width === "monospace",
    serif: entry.shape === "serif",
    cjk: true,
  };
}

let bundledScFallbackBytes: Uint8Array | null = null;
let activeFallbackLocale: BuilderLocale = "zh-CN";
const fallbackInflight = new Map<BuilderLocale, Promise<"ready" | "loaded" | "failed">>();

export function setBundledScFallbackFont(bytes: Uint8Array): void {
  bundledScFallbackBytes = bytes;
}

export function needsLocaleFallbackFetch(locale: BuilderLocale): boolean {
  const fallback = resolveLocaleFallback(locale);
  if (!fallback) return false;
  if (activeFallbackLocale === locale) return false;
  return !cachedIds.has(fallback.cacheId);
}

export async function ensureLocaleFallbackFont(
  locale: BuilderLocale,
  wasmMod: ThemeBuilderWasmModule,
  wasmInstance: ThemeBuilderWasmInstance,
): Promise<"ready" | "loaded" | "failed"> {
  if (locale === "zh-CN") {
    if (activeFallbackLocale === "zh-CN" || !bundledScFallbackBytes) return "ready";
    wasmMod.register_font("cjk", bundledScFallbackBytes);
    wasmInstance.reload_fonts();
    activeFallbackLocale = "zh-CN";
    return "loaded";
  }

  const fallback = resolveLocaleFallback(locale);
  if (!fallback) return "ready";
  if (activeFallbackLocale === locale) return "ready";

  const existing = fallbackInflight.get(locale);
  if (existing) return existing;

  const task = (async (): Promise<"ready" | "loaded" | "failed"> => {
    const applyBytes = (bytes: Uint8Array) => {
      wasmMod.register_font("cjk", bytes);
      wasmMod.register_font_family(
        fallback.family,
        bytes,
        fallback.monospace,
        fallback.serif,
        fallback.cjk,
      );
      loadedFamilies.add(fallback.family);
      wasmInstance.reload_fonts();
      activeFallbackLocale = locale;
    };

    const cached = await readCachedFontBytes(fallback.cacheId);
    if (cached && cached.byteLength > 0) {
      applyBytes(cached);
      return "loaded";
    }

    for (const url of fallback.urls) {
      try {
        const bytes = await fetchWithProgress(fallback.cacheId, url, fallback.bytes);
        if (bytes.byteLength === 0) continue;
        applyBytes(bytes);
        await writeCachedFontBytes(fallback.cacheId, bytes, {
          family: fallback.family,
          monospace: fallback.monospace,
          serif: fallback.serif,
          cjk: fallback.cjk,
        });
        return "loaded";
      } catch {
        // Try fallback mirror.
      }
    }
    return "failed";
  })().finally(() => {
    fallbackInflight.delete(locale);
  });

  fallbackInflight.set(locale, task);
  return task;
}

function normalizeKey(name: string): string {
  return name.toLowerCase().replace(/[ \-_]/g, "");
}

function isCjkEntry(entry: FontEntry): boolean {
  return entry.languages.some((l) => CJK_LANGS.has(l)) && !entry.languages.includes("latin");
}

function hasCjkLanguage(entry: FontEntry): boolean {
  return entry.languages.some((l) => CJK_LANGS.has(l));
}

export function getFontSource(id: string): FontSourceInfo | undefined {
  return FONT_SOURCES[id];
}

export function findFontEntry(family: string): FontEntry | undefined {
  const target = normalizeKey(family);
  if (!target) return undefined;
  return fontCatalog.find((entry) => {
    if (normalizeKey(entry.family) === target || normalizeKey(entry.label) === target) {
      return true;
    }
    const aliases = BUILTIN_ALIASES[entry.id];
    return aliases ? aliases.some((a) => normalizeKey(a) === target) : false;
  });
}

export function isFontLoaded(family: string): boolean {
  const target = normalizeKey(family);
  for (const name of loadedFamilies) {
    if (normalizeKey(name) === target) return true;
  }
  return false;
}

export function isFontCached(id: string): boolean {
  return cachedIds.has(id);
}

export function getCachedFontStats(): { count: number; totalBytes: number } {
  let totalBytes = 0;
  for (const size of cachedBytes.values()) totalBytes += size;
  return { count: cachedIds.size, totalBytes };
}

export function getFontDownloadState(entry: FontEntry): FontDownloadState {
  if (BUILTIN_FONT_IDS.has(entry.id)) return "builtin";
  if (isFontLoaded(entry.family)) return "loaded";
  if (cachedIds.has(entry.id)) return "cached";
  const src = FONT_SOURCES[entry.id];
  return src?.kind === "direct" ? "direct" : "archive";
}

function cacheUrlForId(id: string): string {
  const version = FONT_SOURCES[id]?.sha256;
  return `${CACHE_META_PREFIX}${encodeURIComponent(id)}${version ? `?v=${version}` : ""}`;
}

async function openFontCache(): Promise<Cache | null> {
  if (typeof window === "undefined" || !("caches" in window)) return null;
  try {
    return await window.caches.open(CACHE_NAME);
  } catch {
    return null;
  }
}

export async function hydrateCachedFonts(): Promise<CachedFontInfo[]> {
  const cache = await openFontCache();
  if (!cache) return [];
  try {
    const keys = await cache.keys();
    const list: CachedFontInfo[] = [];
    for (const req of keys) {
      if (!req.url.startsWith(CACHE_META_PREFIX)) continue;
      const id = decodeURIComponent(req.url.slice(CACHE_META_PREFIX.length).split("?")[0]);
      // Ignore removed families and earlier versions without discarding local uploads.
      if (!FONT_SOURCES[id] && !id.startsWith("local.") && !id.startsWith("locale.")) continue;
      if (req.url !== cacheUrlForId(id)) continue;
      const res = await cache.match(req);
      if (!res) continue;
      const family = res.headers.get("x-plinth-family") || id;
      const bytes = Number(res.headers.get("x-plinth-bytes") || 0);
      const monospace = res.headers.get("x-plinth-mono") === "1";
      const serif = res.headers.get("x-plinth-serif") === "1";
      const cjk = res.headers.get("x-plinth-cjk") === "1";
      cachedIds.add(id);
      if (bytes > 0) cachedBytes.set(id, bytes);
      list.push({ id, family, bytes, monospace, serif, cjk });
    }
    return list;
  } catch {
    return [];
  }
}

async function readCachedFontBytes(id: string): Promise<Uint8Array | null> {
  const cache = await openFontCache();
  if (!cache) return null;
  try {
    const res = await cache.match(cacheUrlForId(id));
    if (!res) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

async function writeCachedFontBytes(
  id: string,
  bytes: Uint8Array,
  meta: { family: string; monospace: boolean; serif: boolean; cjk: boolean },
): Promise<void> {
  const cache = await openFontCache();
  if (!cache) return;
  try {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    await cache.put(
      cacheUrlForId(id),
      new Response(copy, {
        headers: {
          "content-type": "font/ttf",
          "x-plinth-family": meta.family,
          "x-plinth-bytes": String(bytes.byteLength),
          "x-plinth-mono": meta.monospace ? "1" : "0",
          "x-plinth-serif": meta.serif ? "1" : "0",
          "x-plinth-cjk": meta.cjk ? "1" : "0",
        },
      }),
    );
    cachedIds.add(id);
    cachedBytes.set(id, bytes.byteLength);
  } catch {
    // Gracefully skip persistence if quota is exceeded.
  }
}

async function fetchWithProgress(
  id: string,
  url: string,
  fallbackBytes: number,
  onProgress?: (loaded: number, total: number) => void,
): Promise<Uint8Array> {
  const bytes = await readFontResponse(url, fallbackBytes, onProgress);
  const expected = FONT_SOURCES[id]?.sha256;
  if (expected) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const actual = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    if (actual !== expected) throw new Error(`Unexpected font data for ${id}`);
  }
  return bytes;
}

async function readFontResponse(
  url: string,
  fallbackBytes: number,
  onProgress?: (loaded: number, total: number) => void,
): Promise<Uint8Array<ArrayBuffer>> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const headerLen = Number(res.headers.get("content-length") || 0);
  const total = headerLen > 0 ? headerLen : fallbackBytes;

  if (!res.body) {
    const buf = new Uint8Array(await res.arrayBuffer());
    onProgress?.(buf.byteLength, buf.byteLength);
    return buf;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.byteLength;
      onProgress?.(received, Math.max(total, received));
    }
  }
  const merged = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  onProgress?.(received, received);
  return merged;
}

export async function downloadAndRegisterFont(
  entry: FontEntry,
  wasmMod: ThemeBuilderWasmModule,
  wasmInstance: ThemeBuilderWasmInstance,
  onProgress?: (loaded: number, total: number) => void,
): Promise<boolean> {
  if (BUILTIN_FONT_IDS.has(entry.id) || isFontLoaded(entry.family)) {
    return true;
  }
  const key = normalizeKey(entry.family);
  const existing = inflight.get(key);
  if (existing) return existing;

  const monospace = entry.width === "monospace";
  const serif = entry.shape === "serif";
  const cjk = hasCjkLanguage(entry);

  const task = (async () => {
    // 1. Check persistent browser cache first.
    const cached = await readCachedFontBytes(entry.id);
    if (cached && cached.byteLength > 0) {
      wasmMod.register_font_family(entry.family, cached, monospace, serif, cjk);
      loadedFamilies.add(entry.family);
      wasmInstance.reload_fonts();
      onProgress?.(cached.byteLength, cached.byteLength);
      return true;
    }

    // 2. Try the client source first, then the same revision on the CDN.
    const src = FONT_SOURCES[entry.id];
    if (!src || src.kind !== "direct") return false;
    const urls = [src.primaryUrl, src.fallbackUrl].filter((u): u is string => Boolean(u));
    for (const url of urls) {
      try {
        const bytes = await fetchWithProgress(entry.id, url, entry.bytes, onProgress);
        if (bytes.byteLength === 0) continue;
        wasmMod.register_font_family(entry.family, bytes, monospace, serif, cjk);
        loadedFamilies.add(entry.family);
        wasmInstance.reload_fonts();
        await writeCachedFontBytes(entry.id, bytes, {
          family: entry.family,
          monospace,
          serif,
          cjk,
        });
        return true;
      } catch {
        // Try fallback mirror.
      }
    }
    return false;
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, task);
  return task;
}

export async function ensureWebFontLoaded(
  family: string,
  wasmMod: ThemeBuilderWasmModule,
  wasmInstance: ThemeBuilderWasmInstance,
  onProgress?: (loaded: number, total: number) => void,
): Promise<boolean> {
  if (!family.trim()) return true;
  if (isFontLoaded(family)) return true;

  // Also check if a cached custom/local font matches.
  const localId = `local.${normalizeKey(family)}`;
  if (cachedIds.has(localId)) {
    const bytes = await readCachedFontBytes(localId);
    if (bytes) {
      const cache = await openFontCache();
      const res = await cache?.match(cacheUrlForId(localId));
      wasmMod.register_font_family(
        family,
        bytes,
        res?.headers.get("x-plinth-mono") === "1",
        res?.headers.get("x-plinth-serif") === "1",
        res?.headers.get("x-plinth-cjk") === "1",
      );
      loadedFamilies.add(family);
      wasmInstance.reload_fonts();
      return true;
    }
  }

  const entry = findFontEntry(family);
  if (!entry) return false;
  return downloadAndRegisterFont(entry, wasmMod, wasmInstance, onProgress);
}

export async function registerLocalFontFile(
  file: File,
  wasmMod: ThemeBuilderWasmModule,
  wasmInstance: ThemeBuilderWasmInstance,
  opts: { monospace: boolean; serif: boolean; cjk: boolean },
): Promise<string> {
  const rawName = file.name.replace(/\.(ttf|otf|ttc)$/i, "");
  const packaged = fontCatalog.find((entry) =>
    FONT_SOURCES[entry.id]?.member?.split("/").pop() === file.name,
  );
  const cleanName = packaged?.family || rawName.replace(/[-_ ]?(Regular|Variable|VF|\[.*\])$/i, "").trim() || rawName;
  const bytes = new Uint8Array(await file.arrayBuffer());
  wasmMod.register_font_family(cleanName, bytes, opts.monospace, opts.serif, opts.cjk);
  loadedFamilies.add(cleanName);
  wasmInstance.reload_fonts();
  const id = `local.${normalizeKey(cleanName)}`;
  void writeCachedFontBytes(id, bytes, { family: cleanName, ...opts });
  return cleanName;
}

export async function saveFontToDisk(entry: FontEntry): Promise<boolean> {
  let bytes = await readCachedFontBytes(entry.id);
  const src = FONT_SOURCES[entry.id];
  if (!bytes && src?.kind === "direct") {
    const urls = [src.primaryUrl, src.fallbackUrl].filter((u): u is string => Boolean(u));
    for (const url of urls) {
      try {
        bytes = await fetchWithProgress(entry.id, url, entry.bytes);
        if (bytes.byteLength > 0) break;
      } catch {
        // Try fallback mirror.
      }
    }
  }
  if (!bytes || bytes.byteLength === 0) return false;
  const ext = src?.primaryUrl?.toLowerCase().endsWith(".otf") ? "otf" : "ttf";
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: ext === "otf" ? "font/otf" : "font/ttf" });
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = objectUrl;
  a.download = `${entry.family.replace(/\s+/g, "-")}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  return true;
}

export async function removeCachedFont(id: string): Promise<void> {
  const cache = await openFontCache();
  if (cache) {
    try {
      await cache.delete(cacheUrlForId(id));
    } catch {
      // Ignore cache deletion failures.
    }
  }
  cachedIds.delete(id);
  cachedBytes.delete(id);
}

export async function clearFontCache(): Promise<void> {
  if (typeof window !== "undefined" && "caches" in window) {
    try {
      await window.caches.delete(CACHE_NAME);
    } catch {
      // Ignore cache deletion failures.
    }
  }
  cachedIds.clear();
  cachedBytes.clear();
}

export function isFontEntryCjkOnly(entry: FontEntry): boolean {
  return isCjkEntry(entry);
}
