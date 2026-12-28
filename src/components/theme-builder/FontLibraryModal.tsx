import { useMemo, useState } from "react";
import {
  Check,
  Download,
  ExternalLink,
  HardDrive,
  Loader2,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, InputGroup } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { IconTooltip } from "@/components/ui/tooltip";
import {
  FONT_COUNT,
  FONT_LANGUAGES,
  FONT_STYLES,
  FONT_USAGES,
  fontCatalog,
  formatBytes,
  type FontEntry,
  type FontLanguage,
  type FontStyle,
  type FontUsage,
} from "@/lib/font-catalog";
import {
  BUILTIN_FONT_IDS,
  clearFontCache,
  downloadAndRegisterFont,
  getCachedFontStats,
  getFontDownloadState,
  getFontSource,
  isFontCached,
  isFontLoaded,
  removeCachedFont,
  saveFontToDisk,
} from "./fonts";
import { formatMsg, getBuilderMessages } from "./i18n";
import type { BuilderLocale, BuilderState } from "./types";
import type {
  ThemeBuilderWasmInstance,
  ThemeBuilderWasmModule,
} from "./WasmPreviewCanvas";

export type FontSlotKey =
  | "ui_font"
  | "body_font"
  | "body_cjk_font"
  | "heading_font"
  | "heading_cjk_font"
  | "mono_font";

export const FONT_SLOTS: ReadonlyArray<{
  key: FontSlotKey;
  en: string;
  zh: string;
}> = [
  { key: "ui_font", en: "UI", zh: "界面" },
  { key: "body_font", en: "Body Latin", zh: "正文·西文" },
  { key: "body_cjk_font", en: "Body CJK", zh: "正文·中文" },
  { key: "heading_font", en: "Heading Latin", zh: "标题·西文" },
  { key: "heading_cjk_font", en: "Heading CJK", zh: "标题·中文" },
  { key: "mono_font", en: "Code Mono", zh: "代码等宽" },
];

type FormFilter = "sans" | "serif" | "monospace" | "proportional";

const SPECIMEN_W = 60;
const SPECIMEN_H = 36;
const SPECIMEN_TOTAL_H = FONT_COUNT * SPECIMEN_H;

const LANG_LABELS: Record<FontLanguage, [string, string]> = {
  simplified: ["SC", "简中"],
  traditional: ["TC", "繁中"],
  hongkong: ["HK", "港繁"],
  japanese: ["JA", "日文"],
  korean: ["KO", "韩文"],
  latin: ["Latin", "拉丁"],
  french: ["FR", "法文"],
  greek: ["GR", "希腊"],
  cyrillic: ["CY", "西里尔"],
};

const FORM_LABELS: Record<FormFilter, [string, string]> = {
  sans: ["Sans", "无衬线"],
  serif: ["Serif", "衬线"],
  monospace: ["Mono", "等宽"],
  proportional: ["Prop", "比例"],
};

const USAGE_LABELS: Record<FontUsage, [string, string]> = {
  reading: ["Reading", "阅读"],
  interface: ["UI", "界面"],
  heading: ["Heading", "标题"],
  code: ["Code", "代码"],
  terminal: ["Terminal", "终端"],
};

const STYLE_LABELS: Record<FontStyle, [string, string]> = {
  book: ["Book", "书刊"],
  hand: ["Hand", "手写"],
  pixel: ["Pixel", "像素"],
  round: ["Round", "圆体"],
  geometric: ["Geo", "几何"],
  legible: ["Legible", "易辨"],
};

function normalizeQuery(text: string): string {
  return text.trim().toLowerCase().replace(/[ \-_]/g, "");
}

export interface FontLibraryModalProps {
  locale: BuilderLocale;
  initialSlot: FontSlotKey;
  state: BuilderState;
  wasmMod: ThemeBuilderWasmModule | null;
  wasmInstance: ThemeBuilderWasmInstance | null;
  localFonts: string[];
  onApplyFont: (slot: FontSlotKey, family: string) => void;
  onClearSlot: (slot: FontSlotKey) => void;
  onUploadLocal: (file: File | undefined, slot: FontSlotKey) => void;
  onFontStateChanged: (msg?: string) => void;
  onClose: () => void;
}

function defaultCjkLanguageForLocale(locale: BuilderLocale): FontLanguage | null {
  switch (locale) {
    case "zh-CN":
      return "simplified";
    case "zh-TW":
      return "traditional";
    case "ja":
      return "japanese";
    case "ko":
      return "korean";
    default:
      return null;
  }
}

export function FontLibraryModal({
  locale,
  initialSlot,
  state,
  wasmMod,
  wasmInstance,
  localFonts,
  onApplyFont,
  onClearSlot,
  onUploadLocal,
  onFontStateChanged,
  onClose,
}: FontLibraryModalProps) {
  const m = getBuilderMessages(locale);
  const fm = m.fontsModal;
  const [slot, setSlot] = useState<FontSlotKey>(initialSlot);
  const [tab, setTab] = useState<"all" | "cached">("all");
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<FontLanguage | null>(() =>
    initialSlot === "body_cjk_font" || initialSlot === "heading_cjk_font"
      ? defaultCjkLanguageForLocale(locale)
      : null,
  );
  const [form, setForm] = useState<FormFilter | null>(() =>
    initialSlot === "mono_font" ? "monospace" : null,
  );
  const [usage, setUsage] = useState<FontUsage | null>(null);
  const [style, setStyle] = useState<FontStyle | null>(null);
  const [userTouchedFilters, setUserTouchedFilters] = useState(false);

  const [downloading, setDownloading] = useState<
    Record<string, { loaded: number; total: number }>
  >({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [revision, setRevision] = useState(0);

  const activeChain = state.typography[slot] ?? [];
  const activePrimary = activeChain[0] ?? "";
  const cacheStats = useMemo(() => getCachedFontStats(), [revision]);

  const downloadedCount = useMemo(() => {
    const seen = new Set<string>();
    for (const f of fontCatalog) {
      if (BUILTIN_FONT_IDS.has(f.id) || isFontLoaded(f.family) || isFontCached(f.id)) {
        seen.add(f.id);
      }
    }
    return seen.size + localFonts.length;
  }, [localFonts.length, revision]);

  const filtered = useMemo(() => {
    const q = normalizeQuery(query);
    return fontCatalog
      .filter((entry) => {
        if (tab === "cached") {
          const ready =
            BUILTIN_FONT_IDS.has(entry.id) ||
            isFontLoaded(entry.family) ||
            isFontCached(entry.id);
          if (!ready) return false;
        }
        if (language && !entry.languages.includes(language)) return false;
        if (form) {
          if (form === "sans" || form === "serif") {
            if (entry.shape !== form) return false;
          } else if (entry.width !== form) {
            return false;
          }
        }
        if (usage && !entry.usage.includes(usage)) return false;
        if (style && !entry.style.includes(style)) return false;
        if (q) {
          const hay = [entry.family, entry.label, entry.id, entry.sourceLabel]
            .map(normalizeQuery)
            .join(" ");
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.rank - b.rank || a.index - b.index);
  }, [form, language, query, revision, style, tab, usage]);

  const handleResetFilters = () => {
    setQuery("");
    setLanguage(null);
    setForm(null);
    setUsage(null);
    setStyle(null);
    setUserTouchedFilters(false);
  };

  const hasFilters = Boolean(query.trim() || language || form || usage || style);

  const handleUseOrDownload = async (entry: FontEntry) => {
    if (!wasmMod || !wasmInstance) return;
    const dlState = getFontDownloadState(entry);
    if (dlState === "archive") {
      onApplyFont(slot, entry.family);
      onFontStateChanged(formatMsg(fm.archiveApplied, { family: entry.family }));
      return;
    }
    if (dlState === "builtin" || dlState === "loaded") {
      onApplyFont(slot, entry.family);
      onFontStateChanged(formatMsg(fm.applied, { name: entry.label }));
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next[entry.id];
      return next;
    });
    setDownloading((prev) => ({
      ...prev,
      [entry.id]: { loaded: 0, total: entry.bytes },
    }));

    const ok = await downloadAndRegisterFont(entry, wasmMod, wasmInstance, (loaded, total) => {
      setDownloading((prev) => ({ ...prev, [entry.id]: { loaded, total } }));
    });

    setDownloading((prev) => {
      const next = { ...prev };
      delete next[entry.id];
      return next;
    });

    if (ok) {
      setRevision((r) => r + 1);
      onApplyFont(slot, entry.family);
      onFontStateChanged(formatMsg(fm.downloadedApplied, { name: entry.label }));
    } else {
      setErrors((prev) => ({
        ...prev,
        [entry.id]: fm.downloadFailed,
      }));
    }
  };

  const handleSaveDisk = async (entry: FontEntry) => {
    const ok = await saveFontToDisk(entry);
    if (ok) {
      onFontStateChanged(formatMsg(fm.saving, { name: entry.label }));
    } else {
      onFontStateChanged(formatMsg(fm.saveFailed, { name: entry.label }));
    }
  };

  const handleRemoveCached = async (entry: FontEntry) => {
    await removeCachedFont(entry.id);
    setRevision((r) => r + 1);
    onFontStateChanged(formatMsg(fm.removedCached, { name: entry.label }));
  };

  const handleClearAllCache = async () => {
    await clearFontCache();
    setRevision((r) => r + 1);
    onFontStateChanged(fm.clearedCache);
  };

  const switchSlot = (next: FontSlotKey) => {
    setSlot(next);
    if (!userTouchedFilters) {
      if (next === "mono_font") {
        setForm("monospace");
        setLanguage(null);
      } else if (next === "body_cjk_font" || next === "heading_cjk_font") {
        setLanguage(defaultCjkLanguageForLocale(locale));
        setForm(null);
      } else {
        setLanguage(null);
        setForm(null);
      }
    }
  };

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent
        className="max-w-[880px] h-[84vh] max-h-[820px]"
        aria-label={fm.dialogAria}
      >
        {/* Header */}
        <DialogHeader>
          <div className="flex items-center gap-3 min-w-0">
            <DialogTitle className="truncate">
              {formatMsg(fm.title, { count: FONT_COUNT })}
            </DialogTitle>
            <SegmentedControl
              value={tab}
              onValueChange={(next) => {
                if (next === "all" || next === "cached") setTab(next);
              }}
            >
              <SegmentedControlIndicator />
              <SegmentedControlItem value="all">
                {formatMsg(fm.allCount, { count: FONT_COUNT })}
              </SegmentedControlItem>
              <SegmentedControlItem value="cached">
                {formatMsg(fm.readyCount, { count: downloadedCount })}
              </SegmentedControlItem>
            </SegmentedControl>
          </div>
        </DialogHeader>

        {/* Slot Switcher + Active Chain Bar */}
        <div className="flex items-center justify-between gap-2.5 border-b border-[#ededf0] bg-[#fafafa] px-4 py-2 shrink-0">
          <Tabs
            value={slot}
            onValueChange={(next) => {
              if (next) switchSlot(next as FontSlotKey);
            }}
          >
            <TabsList className="border-b-0 gap-1 flex-wrap">
              {FONT_SLOTS.map((s) => (
                <TabsTab
                  key={s.key}
                  value={s.key}
                  className="h-[26px] rounded-md border border-b border-transparent px-2.5 py-0 text-[11.5px] font-medium hover:bg-accent data-[selected]:border-border data-[selected]:border-b-border data-[selected]:bg-card data-[selected]:text-brand data-[selected]:font-semibold data-[selected]:shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
                >
                  {m.fontSlots[s.key] ?? s.en}
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>

          <Badge variant="outline" className="gap-1.5 py-0.5 px-2.5 font-normal text-[11.5px]">
            <span className="opacity-55">{fm.activeLabel}</span>
            <span className="font-medium truncate max-w-[140px]">
              {activePrimary || fm.default}
            </span>
            {activePrimary && (
              <IconTooltip label={fm.resetDefault}>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="h-4 w-4 text-muted-foreground hover:text-foreground"
                  onClick={() => onClearSlot(slot)}
                >
                  <RotateCcw size={11} />
                </Button>
              </IconTooltip>
            )}
          </Badge>
        </div>

        {/* Search + Faceted Filters */}
        <div className="flex flex-col gap-1.5 border-b border-border px-4 py-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <InputGroup className="h-8">
              <Search size={13} className="shrink-0" />
              <Input
                type="text"
                value={query}
                placeholder={fm.searchPlaceholder}
                className="h-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={m.sidebar.clearSearch}
                  onClick={() => setQuery("")}
                >
                  <X size={13} />
                </Button>
              )}
            </InputGroup>
            <span className="font-mono text-[11px] text-muted-foreground whitespace-nowrap tabular-nums">
              {filtered.length} / {FONT_COUNT}
            </span>
            {hasFilters && (
              <Button variant="outline" size="sm" onClick={handleResetFilters}>
                <RotateCcw size={12} />
                {fm.reset}
              </Button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-start gap-2">
              <span className="w-10 shrink-0 pt-1 text-[10.5px] font-semibold text-muted-foreground">
                {fm.script}
              </span>
              <div
                role="group"
                aria-label={fm.scriptFilter}
                className="flex flex-1 flex-wrap gap-1"
              >
                <Button
                  size="xs"
                  aria-label={fm.allScripts}
                  variant={language === null ? "default" : "outline"}
                  onClick={() => {
                    setLanguage(null);
                    setUserTouchedFilters(true);
                  }}
                >
                  {fm.all}
                </Button>
                {FONT_LANGUAGES.map((lang) => (
                  <Button
                    key={lang}
                    size="xs"
                    variant={language === lang ? "default" : "outline"}
                    onClick={() => {
                      setLanguage(language === lang ? null : lang);
                      setUserTouchedFilters(true);
                    }}
                  >
                    {fm.langs[lang] ?? LANG_LABELS[lang][0]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2">
              <span className="w-10 shrink-0 pt-1 text-[10.5px] font-semibold text-muted-foreground">
                {fm.form}
              </span>
              <div
                role="group"
                aria-label={fm.formFilter}
                className="flex flex-1 flex-wrap items-center gap-1"
              >
                <Button
                  size="xs"
                  aria-label={fm.allForms}
                  variant={form === null ? "default" : "outline"}
                  onClick={() => {
                    setForm(null);
                    setUserTouchedFilters(true);
                  }}
                >
                  {fm.all}
                </Button>
                {(["sans", "serif", "monospace", "proportional"] as const).map((f) => (
                  <Button
                    key={f}
                    size="xs"
                    variant={form === f ? "default" : "outline"}
                    onClick={() => {
                      setForm(form === f ? null : f);
                      setUserTouchedFilters(true);
                    }}
                  >
                    {fm.forms[f] ?? FORM_LABELS[f][0]}
                  </Button>
                ))}
                <Separator orientation="vertical" className="mx-1 h-3 self-center" />
                {FONT_USAGES.map((u) => (
                  <Button
                    key={u}
                    size="xs"
                    variant={usage === u ? "default" : "outline"}
                    onClick={() => {
                      setUsage(usage === u ? null : u);
                      setUserTouchedFilters(true);
                    }}
                  >
                    {fm.usages[u] ?? USAGE_LABELS[u][0]}
                  </Button>
                ))}
                <Separator orientation="vertical" className="mx-1 h-3 self-center" />
                {FONT_STYLES.map((st) => (
                  <Button
                    key={st}
                    size="xs"
                    variant={style === st ? "default" : "outline"}
                    onClick={() => {
                      setStyle(style === st ? null : st);
                      setUserTouchedFilters(true);
                    }}
                  >
                    {fm.styles[st] ?? STYLE_LABELS[st][0]}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Specimen Cards Grid */}
        <div className="flex-1 overflow-y-auto bg-background px-4 py-3">
          {tab === "cached" && localFonts.length > 0 && (
            <div className="mb-3">
              <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {fm.uploadedLocal}
              </div>
              <div className="tb-font-grid">
                {localFonts.map((fam) => {
                  const isActive = activePrimary === fam;
                  return (
                    <div key={fam} className="tb-font-card" data-active={isActive}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold text-foreground truncate">{fam}</div>
                          <div className="text-[10.5px] text-muted-foreground mt-0.5">
                            {fm.localReady}
                          </div>
                        </div>
                        <Button
                          variant={isActive ? "default" : "outline"}
                          onClick={() => onApplyFont(slot, fam)}
                        >
                          {isActive ? (
                            <>
                              <Check size={12} /> {fm.active}
                            </>
                          ) : (
                            fm.use
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="p-10 text-center text-xs text-muted-foreground">
              {fm.noMatches}
            </div>
          ) : (
            <div className="tb-font-grid">
              {filtered.map((entry) => {
                const offsetY = -entry.index * SPECIMEN_H;
                const dlState = getFontDownloadState(entry);
                const progress = downloading[entry.id];
                const isActive =
                  activePrimary.toLowerCase().replace(/[ \-_]/g, "") ===
                  entry.family.toLowerCase().replace(/[ \-_]/g, "");
                const src = getFontSource(entry.id);
                const err = errors[entry.id];
                const pct =
                  progress && progress.total > 0
                    ? Math.min(100, Math.round((progress.loaded / progress.total) * 100))
                    : 0;

                return (
                  <article key={entry.id} className="tb-font-card" data-active={isActive}>
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className="tb-font-specimen"
                        role="img"
                        aria-label={entry.label}
                        style={{
                          width: `${SPECIMEN_W}px`,
                          height: `${SPECIMEN_H}px`,
                          WebkitMaskSize: `${SPECIMEN_W}px ${SPECIMEN_TOTAL_H}px`,
                          maskSize: `${SPECIMEN_W}px ${SPECIMEN_TOTAL_H}px`,
                          WebkitMaskPosition: `0 ${offsetY}px`,
                          maskPosition: `0 ${offsetY}px`,
                        }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12.5px] font-semibold text-foreground truncate">
                            {entry.label}
                          </span>
                          {(dlState === "builtin" ||
                            dlState === "loaded" ||
                            dlState === "cached") && (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0"
                              title={dlState === "builtin" ? fm.builtIn : fm.downloadedReady}
                            />
                          )}
                        </div>
                        <div className="text-[10.5px] text-muted-foreground mt-0.5 truncate">
                          {entry.sourceLabel} · {formatBytes(entry.bytes)}
                          {dlState === "builtin" && ` · ${fm.builtIn}`}
                          {dlState === "cached" && ` · ${fm.cached}`}
                          {dlState === "archive" && ` · ${fm.archive}`}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {entry.shape && (
                            <Badge variant="chip">
                              {fm.forms[entry.shape] ?? FORM_LABELS[entry.shape][0]}
                            </Badge>
                          )}
                          {entry.width === "monospace" && (
                            <Badge variant="chip">{fm.mono}</Badge>
                          )}
                          {entry.usage.slice(0, 2).map((u) => (
                            <Badge key={u} variant="chip">
                              {fm.usages[u] ?? USAGE_LABELS[u][0]}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    {progress && (
                      <div className="flex items-center gap-2">
                        <Progress value={pct} max={100} className="flex-1" />
                        <span className="font-mono text-[10px] text-muted-foreground tabular-nums whitespace-nowrap">
                          {pct}% · {formatBytes(progress.loaded)}
                        </span>
                      </div>
                    )}

                    {err && <div className="text-[10.5px] text-red-600">{err}</div>}

                    <div className="mt-auto flex items-center justify-end gap-1.5 pt-1">
                      {dlState === "archive" && src?.archiveUrl && (
                        <IconTooltip label={`${fm.archiveTooltip} · ${src.member}`}>
                          <a
                            href={src.archiveUrl}
                            aria-label={`${fm.archiveTooltip} · ${entry.label}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-[26px] items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          >
                            <ExternalLink size={12} /> {fm.archive}
                          </a>
                        </IconTooltip>
                      )}
                      {dlState === "direct" && (
                        <IconTooltip label={fm.saveDisk}>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => void handleSaveDisk(entry)}
                          >
                            <HardDrive size={12} />
                          </Button>
                        </IconTooltip>
                      )}
                      {(dlState === "loaded" || dlState === "cached") && (
                        <>
                          <IconTooltip label={fm.saveDisk}>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => void handleSaveDisk(entry)}
                            >
                              <Download size={12} />
                            </Button>
                          </IconTooltip>
                          <IconTooltip label={fm.removeCache}>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => void handleRemoveCached(entry)}
                            >
                              <Trash2 size={12} />
                            </Button>
                          </IconTooltip>
                        </>
                      )}

                      <Button
                        disabled={Boolean(progress)}
                        variant={isActive ? "default" : "outline"}
                        onClick={() => void handleUseOrDownload(entry)}
                      >
                        {progress ? (
                          <>
                            <Loader2 size={12} className="animate-spin" />
                            {fm.loading}
                          </>
                        ) : isActive ? (
                          <>
                            <Check size={12} />
                            {fm.active}
                          </>
                        ) : dlState === "builtin" || dlState === "loaded" ? (
                          fm.use
                        ) : dlState === "cached" ? (
                          fm.useCached
                        ) : dlState === "direct" ? (
                          <>
                            <Download size={12} />
                            {fm.download}
                          </>
                        ) : (
                          fm.setName
                        )}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2.5 border-t border-border bg-card px-4 py-2.5 shrink-0">
          <label className="inline-flex h-7 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-[11.5px] font-medium text-foreground cursor-pointer transition-colors hover:bg-accent">
            <Upload size={13} />
            {fm.uploadLocal}
            <input
              type="file"
              accept=".ttf,.otf,.ttc"
              className="sr-only"
              onChange={(e) => {
                onUploadLocal(e.target.files?.[0], slot);
                e.currentTarget.value = "";
              }}
            />
          </label>
          <div className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
            <span>
              {formatMsg(fm.cacheSummary, {
                count: cacheStats.count,
                size: formatBytes(cacheStats.totalBytes),
              })}
            </span>
            {cacheStats.count > 0 && (
              <Button variant="outline" onClick={() => void handleClearAllCache()}>
                <Trash2 size={12} />
                {fm.clearCache}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
