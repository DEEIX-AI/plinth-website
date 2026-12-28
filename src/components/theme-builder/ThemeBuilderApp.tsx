import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Skeleton, SkulletProvider } from "skullet/react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Download,
  Filter,
  Globe,
  Loader2,
  Lock,
  Moon,
  Redo2,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Share2,
  ShieldCheck,
  Shuffle,
  Sun,
  Trash2,
  Undo2,
  Unlock,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input, InputGroup } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { CompactSelect } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { IconTooltip } from "@/components/ui/tooltip";
import { FONT_COUNT } from "@/lib/font-catalog";
import { languages, localizedPath } from "@/lib/languages";
import { ColorPickerPopover } from "./ColorPickerPopover";
import { FONT_SLOTS, FontLibraryModal, type FontSlotKey } from "./FontLibraryModal";
import {
  FONT_PAIRINGS,
  ensureLocaleFallbackFont,
  ensureWebFontLoaded,
  findFontEntry,
  getFontSource,
  hydrateCachedFonts,
  isFontCached,
  isFontLoaded,
  needsLocaleFallbackFetch,
  registerLocalFontFile,
  type FontPairingPreset,
} from "./fonts";
import {
  BUILDER_LOCALES,
  SPECIMEN_LOCALES,
  formatMsg,
  getBuilderMessages,
  resolveBuilderLocale,
} from "./i18n";
import { ContrastModal, ExportModal, ImportModal, SaveModal } from "./Modals";
import { loadSpecimenWorkspace, type SpecimenWorkspace } from "./samples";
import { decodeShareHash, encodeShareHash } from "./share";
import {
  INTERFACE_GROUPS,
  LOCK_DIMENSIONS,
  MARKDOWN_GROUPS,
  SYNTAX_GROUPS,
  type ColorTokenDef,
  type TokenGroupDef,
} from "./tokens";
import type {
  BuilderLocale,
  BuilderState,
  BuiltinThemeMeta,
  PreviewScene,
  SavedThemeEntry,
  SidebarTab,
  ThemeLocks,
  ThemeMood,
} from "./types";
import {
  WasmPreviewCanvas,
  type ThemeBuilderWasmInstance,
  type ThemeBuilderWasmModule,
} from "./WasmPreviewCanvas";

const STORAGE_KEY = "plinth.themeBuilder.saved.v1";

const DEFAULT_LOCKS: ThemeLocks = {
  surface: false,
  accent: false,
  syntax: false,
  fonts: false,
  headings: false,
  blocks: false,
  rhythm: false,
  chrome: false,
};

const SCENE_OPTIONS: ReadonlyArray<{ id: PreviewScene; en: string; zh: string }> = [
  { id: "markdown", en: "MD", zh: "排版" },
  { id: "article", en: "Doc", zh: "长文" },
  { id: "split", en: "Split", zh: "分栏" },
  { id: "source", en: "Code", zh: "源码" },
  { id: "json", en: "JSON", zh: "JSON" },
];

const MOOD_OPTIONS: ReadonlyArray<{ id: ThemeMood; en: string; zh: string }> = [
  { id: "auto", en: "Auto", zh: "全部" },
  { id: "editorial", en: "Editorial", zh: "刊物" },
  { id: "engineering", en: "Code", zh: "工程" },
  { id: "atmospheric", en: "Wash", zh: "氛围" },
  { id: "minimal", en: "Minimal", zh: "极简" },
];

const GROUP_LOCK_DIM: Partial<Record<string, keyof ThemeLocks>> = {
  "md-fonts": "fonts",
  "md-rhythm": "rhythm",
  "md-headings": "headings",
  "md-blocks": "blocks",
  "md-styles": "blocks",
  "md-table-list": "blocks",
  "layout-geometry": "chrome",
  "surfaces-bars": "chrome",
  "borders-controls": "chrome",
  interactive: "chrome",
  "editor-chrome": "chrome",
  "git-status": "chrome",
  "syntax-core": "syntax",
  alerts: "syntax",
};

function loadSavedThemes(): SavedThemeEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSavedThemes(entries: SavedThemeEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota failures in local preview.
  }
}

function isModified(
  token: ColorTokenDef,
  current: BuilderState,
  baseline: BuilderState | null,
): boolean {
  if (!baseline) return false;
  return token.getRaw(current) !== token.getRaw(baseline);
}

function findTokenById(tokenId: string): { tab: SidebarTab; groupId: string; token: ColorTokenDef } | null {
  const tables: Array<[SidebarTab, TokenGroupDef[]]> = [
    ["interface", INTERFACE_GROUPS],
    ["syntax", SYNTAX_GROUPS],
    ["markdown", MARKDOWN_GROUPS],
  ];
  for (const [tab, groups] of tables) {
    for (const group of groups) {
      const token = group.tokens.find((t) => t.id === tokenId || t.tomlKey === tokenId);
      if (token) return { tab, groupId: group.id, token };
    }
  }
  return null;
}

export function ThemeBuilderApp() {
  const wasmRef = useRef<ThemeBuilderWasmInstance | null>(null);
  const wasmModRef = useRef<ThemeBuilderWasmModule | null>(null);
  const activeWorkspaceRef = useRef<{ locale: BuilderLocale; ws: SpecimenWorkspace } | null>(null);
  const seedRef = useRef<bigint>(BigInt(Date.now() & 0xffff_ffff) ^ 0x9e37_79b9n);

  const [locale, setLocale] = useState<BuilderLocale>(() => {
    if (typeof window !== "undefined") {
      return resolveBuilderLocale(new URLSearchParams(window.location.search).get("lang"));
    }
    return "en";
  });
  const m = useMemo(() => getBuilderMessages(locale), [locale]);
  const zhChrome = locale === "zh-CN" || locale === "zh-TW";
  const localeSeqRef = useRef(0);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const [builtins, setBuiltins] = useState<BuiltinThemeMeta[]>([]);
  const [savedThemes, setSavedThemes] = useState<SavedThemeEntry[]>(() =>
    typeof window !== "undefined" ? loadSavedThemes() : [],
  );
  const [activePresetId, setActivePresetId] = useState<string | null>("plinth.default");
  const [activePresetLabel, setActivePresetLabel] = useState("Default");

  const [state, setState] = useState<BuilderState | null>(null);
  const [baseline, setBaseline] = useState<BuilderState | null>(null);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [repaintSignal, setRepaintSignal] = useState(0);

  const [sidebarTab, setSidebarTab] = useState<SidebarTab>("interface");
  const [search, setSearch] = useState("");
  const [modifiedOnly, setModifiedOnly] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "core-palette": true,
    "syntax-core": true,
    alerts: true,
    "md-fonts": true,
    "md-inline": true,
    "md-blocks": true,
    "md-rhythm": true,
    "md-headings": false,
    "md-styles": false,
    "layout-geometry": false,
  });

  const [picker, setPicker] = useState<{
    token: ColorTokenDef;
    anchorRect: DOMRect;
  } | null>(null);
  const [flashedTokenId, setFlashedTokenId] = useState<string | null>(null);

  const [scene, setScene] = useState<PreviewScene>("markdown");
  const [inspectorActive, setInspectorActive] = useState(false);
  const [presetMenuOpen, setPresetMenuOpen] = useState(false);
  const [presetSearch, setPresetSearch] = useState("");
  const [localeMenuOpen, setLocaleMenuOpen] = useState(false);
  const [lockMenuOpen, setLockMenuOpen] = useState(false);
  const [locks, setLocks] = useState<ThemeLocks>(DEFAULT_LOCKS);
  const [pinnedTokens, setPinnedTokens] = useState<Set<string>>(() => new Set());
  const [pinnedFonts, setPinnedFonts] = useState<Set<FontSlotKey>>(() => new Set());
  const [shuffleMood, setShuffleMood] = useState<ThemeMood>("auto");

  const [loadingFont, setLoadingFont] = useState<string | null>(null);
  const [localFonts, setLocalFonts] = useState<string[]>([]);
  const [, setFontVersion] = useState(0);

  const [modal, setModal] = useState<"import" | "failedImport" | "export" | "save" | "contrast" | "fonts" | null>(
    null,
  );
  const [fontModalSlot, setFontModalSlot] = useState<FontSlotKey>("body_font");
  const [sourceDraft, setSourceDraft] = useState("");
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number>(0);
  const sliderUndoBaseRef = useRef<string | null>(null);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const syncState = useCallback((next: BuilderState, resetBaseline = false) => {
    setState(next);
    setSourceDraft(next.toml);
    setSourceError(null);
    if (resetBaseline) setBaseline(next);
    setRepaintSignal((n) => n + 1);
  }, []);

  // Auto-load cached or direct curated fonts declared in the active theme (up to 4.5 MB for CJK pixel/web fonts).
  const autoLoadThemeFonts = useCallback(async (next: BuilderState) => {
    const wasm = wasmRef.current;
    const mod = wasmModRef.current;
    if (!wasm || !mod) return;
    const declared = Array.from(
      new Set(
        [
          next.typography.ui_font[0],
          next.typography.ui_cjk_font[0],
          next.typography.body_font[0],
          next.typography.body_cjk_font[0],
          next.typography.heading_font[0],
          next.typography.heading_cjk_font[0],
          next.typography.mono_font[0],
          next.typography.mono_cjk_font[0],
        ].filter((name): name is string => Boolean(name)),
      ),
    );
    let anyLoaded = false;
    for (const family of declared) {
      if (isFontLoaded(family)) continue;
      const entry = findFontEntry(family);
      const cached = entry ? isFontCached(entry.id) : false;
      const src = entry ? getFontSource(entry.id) : undefined;
      const isCjk = entry?.languages.some((l) =>
        l === "simplified" || l === "traditional" || l === "hongkong" || l === "japanese" || l === "korean",
      );
      const maxAutoBytes = isCjk ? 4_500_000 : 1_500_000;
      if (cached || (entry && src?.kind === "direct" && entry.bytes <= maxAutoBytes)) {
        const ok = await ensureWebFontLoaded(entry!.family, mod, wasm);
        if (ok) anyLoaded = true;
      }
    }
    if (anyLoaded) {
      setFontVersion((v) => v + 1);
      setRepaintSignal((n) => n + 1);
    }
  }, []);

  const syncCanvasLocale = useCallback(
    async (
      targetLocale: BuilderLocale,
      targetScene: PreviewScene,
      instance: ThemeBuilderWasmInstance,
      mod: ThemeBuilderWasmModule,
    ) => {
      const seq = ++localeSeqRef.current;
      const ws = await loadSpecimenWorkspace(targetLocale);
      if (seq !== localeSeqRef.current) return;
      activeWorkspaceRef.current = { locale: targetLocale, ws };
      const target = ws.scenes[targetScene];
      instance.load_custom_workspace(
        ws.wasmLocale,
        ws.root,
        JSON.stringify(ws.files),
        target.path,
        target.mode,
      );
      setRepaintSignal((n) => n + 1);

      const targetMessages = getBuilderMessages(targetLocale);
      const shouldToast = needsLocaleFallbackFetch(targetLocale);
      if (shouldToast) {
        flash(
          formatMsg(targetMessages.toasts.loadingLocaleFont, {
            lang: languages[targetLocale].name,
          }),
        );
      }
      const status = await ensureLocaleFallbackFont(targetLocale, mod, instance);
      if (seq !== localeSeqRef.current) return;
      if (status === "loaded") {
        setRepaintSignal((n) => n + 1);
      } else if (status === "failed") {
        flash(
          formatMsg(targetMessages.toasts.localeFontFailed, {
            lang: languages[targetLocale].name,
          }),
        );
      }
    },
    [flash],
  );

  const loadLinkedTheme = useCallback(
    async (instance: ThemeBuilderWasmInstance) => {
      const { hash, pathname, search } = window.location;
      const link = hash || window.history.state?.plinthTheme;
      if (!link || typeof link !== "string") return false;
      const desktop = link.startsWith("#from=plinth&");
      const shared = await decodeShareHash(link);
      if (wasmRef.current !== instance || window.location.hash !== hash) return true;
      let loaded: BuilderState | null = null;
      if (shared) {
        try {
          loaded = JSON.parse(instance.apply_theme_toml(shared.toml, shared.dark));
        } catch {
          // A newer theme may contain fields this version cannot read.
        }
      }
      if (desktop && hash) {
        // Hide the payload while keeping this tab reloadable.
        window.history.replaceState(
          { ...window.history.state, plinthTheme: loaded ? link : null },
          "",
          pathname + search,
        );
      }
      if (!loaded) {
        if (desktop) setModal("failedImport");
        return false;
      }
      setActivePresetId(null);
      setActivePresetLabel(loaded.meta.name);
      setUndoStack([]);
      setRedoStack([]);
      setPicker(null);
      setModal(null);
      setSidebarTab("interface");
      syncState(loaded, true);
      void autoLoadThemeFonts(loaded);
      flash(desktop ? m.toasts.loadedDesktop : m.toasts.loadedShare);
      return true;
    },
    [autoLoadThemeFonts, flash, m.toasts.loadedDesktop, m.toasts.loadedShare, syncState],
  );

  const handleWasmReady = useCallback(
    async (
      instance: ThemeBuilderWasmInstance,
      mod: ThemeBuilderWasmModule,
      list: BuiltinThemeMeta[],
    ) => {
      wasmRef.current = instance;
      wasmModRef.current = mod;
      setBuiltins(list);
      void hydrateCachedFonts().then((cached) => {
        if (cached.length > 0) {
          setLocalFonts((prev) => {
            const extras = cached
              .filter((c) => c.id.startsWith("local."))
              .map((c) => c.family);
            return extras.length > 0 ? [...new Set([...prev, ...extras])] : prev;
          });
          setFontVersion((v) => v + 1);
        }
      });
      try {
        void syncCanvasLocale(locale, "markdown", instance, mod);
        if (await loadLinkedTheme(instance)) return;
        const initial: BuilderState = JSON.parse(
          instance.load_builtin_theme("plinth.default", false),
        );
        setActivePresetId(list[0]?.id ?? "plinth.default");
        setActivePresetLabel(list[0]?.name ?? "Default");
        syncState(initial, true);
      } catch (err) {
        flash(err instanceof Error ? err.message : String(err));
      }
    },
    [flash, loadLinkedTheme, locale, syncCanvasLocale, syncState],
  );

  // Escape exits canvas inspector mode.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setInspectorActive(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const applyPatch = useCallback(
    (patch: Record<string, unknown>, recordUndo = true) => {
      const wasm = wasmRef.current;
      if (!wasm || !state) return;
      try {
        const next: BuilderState = JSON.parse(
          wasm.apply_theme_patch(state.toml, state.dark, JSON.stringify(patch)),
        );
        if (recordUndo && next.toml !== state.toml) {
          setUndoStack((u) => [...u.slice(-60), state.toml]);
          setRedoStack([]);
        }
        syncState(next);
      } catch (err) {
        flash(err instanceof Error ? err.message : String(err));
      }
    },
    [flash, state, syncState],
  );

  const handleSliderChange = useCallback(
    (patch: Record<string, unknown>) => {
      if (sliderUndoBaseRef.current === null && state) {
        sliderUndoBaseRef.current = state.toml;
      }
      applyPatch(patch, false);
    },
    [applyPatch, state],
  );

  const handleSliderCommit = useCallback(() => {
    const baseToml = sliderUndoBaseRef.current;
    sliderUndoBaseRef.current = null;
    if (baseToml && state && baseToml !== state.toml) {
      setUndoStack((u) => [...u.slice(-60), baseToml]);
      setRedoStack([]);
    }
  }, [state]);

  const handleApplyPairing = useCallback(
    async (pair: FontPairingPreset) => {
      const wasm = wasmRef.current;
      const mod = wasmModRef.current;
      if (!wasm || !mod || !state) return;
      setLoadingFont("pairing");
      const pairLabel = m.fontPairings[pair.id as keyof typeof m.fontPairings] ?? pair.labelEn;
      flash(formatMsg(m.toasts.loadingPairing, { name: pairLabel }));
      const targets = [pair.ui, pair.body, pair.heading, pair.mono, pair.bodyCjk, pair.headingCjk];
      const unique = [...new Set(targets)];
      await Promise.all(unique.map((fam) => ensureWebFontLoaded(fam, mod, wasm)));
      setLoadingFont(null);
      setFontVersion((v) => v + 1);
      applyPatch({
        typography: {
          ui_font: [pair.ui],
          body_font: [pair.body],
          body_cjk_font: [pair.bodyCjk],
          heading_font: [pair.heading],
          heading_cjk_font: [pair.headingCjk],
          mono_font: [pair.mono],
        },
      });
      flash(formatMsg(m.toasts.appliedPairing, { name: pairLabel }));
    },
    [applyPatch, flash, m.fontPairings, m.toasts.appliedPairing, m.toasts.loadingPairing, state],
  );

  const handleUploadLocalFont = useCallback(
    async (file: File | undefined, targetSlot?: FontSlotKey) => {
      const wasm = wasmRef.current;
      const mod = wasmModRef.current;
      if (!file || !wasm || !mod || !state) return;
      try {
        const lower = file.name.toLowerCase();
        const isMono = lower.includes("mono") || lower.includes("code");
        const isSerif = lower.includes("serif") || lower.includes("song") || lower.includes("ming");
        const isCjk =
          lower.includes("sc") ||
          lower.includes("cjk") ||
          lower.includes("han") ||
          lower.includes("kai") ||
          lower.includes("song");
        const family = await registerLocalFontFile(file, mod, wasm, {
          monospace: isMono,
          serif: isSerif,
          cjk: isCjk,
        });
        setLocalFonts((prev) => (prev.includes(family) ? prev : [...prev, family]));
        setFontVersion((v) => v + 1);
        const slot: FontSlotKey =
          targetSlot ?? (isCjk ? "body_cjk_font" : isMono ? "mono_font" : "body_font");
        applyPatch({ typography: { [slot]: [family] } });
        flash(formatMsg(m.toasts.loadedLocalFont, { name: family }));
      } catch (err) {
        flash(err instanceof Error ? err.message : String(err));
      }
    },
    [applyPatch, flash, m.toasts.loadedLocalFont, state],
  );

  const loadPreset = useCallback(
    (id: string, name: string, dark: boolean) => {
      const wasm = wasmRef.current;
      if (!wasm) return;
      try {
        const next: BuilderState = JSON.parse(wasm.load_builtin_theme(id, dark));
        setActivePresetId(id);
        setActivePresetLabel(name);
        setUndoStack([]);
        setRedoStack([]);
        setPicker(null);
        setPresetMenuOpen(false);
        syncState(next, true);
        void autoLoadThemeFonts(next);
      } catch (err) {
        flash(err instanceof Error ? err.message : String(err));
      }
    },
    [autoLoadThemeFonts, flash, syncState],
  );

  const loadSaved = useCallback(
    (entry: SavedThemeEntry) => {
      const wasm = wasmRef.current;
      if (!wasm) return;
      try {
        const next: BuilderState = JSON.parse(wasm.apply_theme_toml(entry.toml, entry.dark));
        setActivePresetId(entry.id);
        setActivePresetLabel(entry.name);
        setUndoStack([]);
        setRedoStack([]);
        setPicker(null);
        setPresetMenuOpen(false);
        syncState(next, true);
        void autoLoadThemeFonts(next);
      } catch (err) {
        flash(err instanceof Error ? err.message : String(err));
      }
    },
    [autoLoadThemeFonts, flash, syncState],
  );

  const handleToggleDark = useCallback(() => {
    const wasm = wasmRef.current;
    if (!wasm || !state?.is_adaptive) return;
    const dark = !state.dark;
    try {
      // Compare edits with the same appearance. Switching modes is not an edit.
      const original = baseline?.is_adaptive && baseline.toml !== state.toml
        ? JSON.parse(wasm.apply_theme_toml(baseline.toml, dark)) as BuilderState
        : null;
      const next: BuilderState = JSON.parse(wasm.apply_theme_toml(state.toml, dark));
      if (baseline?.is_adaptive) setBaseline(original ?? next);
      setPicker(null);
      syncState(next);
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err));
    }
  }, [baseline, flash, state, syncState]);

  const togglePinToken = useCallback((tokenId: string) => {
    setPinnedTokens((prev) => {
      const next = new Set(prev);
      if (next.has(tokenId)) next.delete(tokenId);
      else next.add(tokenId);
      return next;
    });
  }, []);

  const togglePinFont = useCallback((slot: FontSlotKey) => {
    setPinnedFonts((prev) => {
      const next = new Set(prev);
      if (next.has(slot)) next.delete(slot);
      else next.add(slot);
      return next;
    });
  }, []);

  const clearAllPins = useCallback(() => {
    setPinnedTokens(new Set());
    setPinnedFonts(new Set());
  }, []);

  const applyPinnedOverrides = useCallback(
    (
      wasm: ThemeBuilderWasmInstance,
      prevState: BuilderState,
      shuffledState: BuilderState,
    ): BuilderState => {
      if (pinnedTokens.size === 0 && pinnedFonts.size === 0) return shuffledState;
      let cur = shuffledState;
      for (const tokenId of pinnedTokens) {
        const found = findTokenById(tokenId);
        if (!found) continue;
        const raw = found.token.getRaw(prevState);
        const val = raw && !raw.startsWith("$") ? raw : found.token.getResolved(prevState);
        cur = JSON.parse(
          wasm.apply_theme_patch(
            cur.toml,
            cur.dark,
            JSON.stringify(found.token.buildPatch(val, cur)),
          ),
        );
      }
      if (pinnedFonts.size > 0) {
        const typographyPatch: Record<string, string[]> = {};
        for (const slot of pinnedFonts) {
          typographyPatch[slot] = prevState.typography[slot] ?? [];
        }
        cur = JSON.parse(
          wasm.apply_theme_patch(
            cur.toml,
            cur.dark,
            JSON.stringify({ typography: typographyPatch }),
          ),
        );
      }
      return { ...cur, recipe_summary: shuffledState.recipe_summary };
    },
    [pinnedFonts, pinnedTokens],
  );

  const handleShuffle = useCallback(() => {
    const wasm = wasmRef.current;
    if (!wasm || !state) return;
    seedRef.current = (seedRef.current + 0x9e37_79b9_7f4a_7c15n) & 0xffff_ffff_ffff_ffffn;
    try {
      const shuffled: BuilderState = JSON.parse(
        wasm.shuffle_theme(
          state.toml,
          state.dark,
          seedRef.current,
          JSON.stringify({ ...locks, mood: shuffleMood }),
        ),
      );
      const next = applyPinnedOverrides(wasm, state, shuffled);
      setUndoStack((u) => [...u.slice(-60), state.toml]);
      setRedoStack([]);
      setPicker(null);
      syncState(next);
      void autoLoadThemeFonts(next);
      if (next.recipe_summary) {
        const title = zhChrome ? next.recipe_summary.title_zh : next.recipe_summary.title_en;
        const dims = zhChrome ? next.recipe_summary.dimensions_zh : next.recipe_summary.dimensions_en;
        const detail = dims?.[0] ? ` · ${dims[0]}` : "";
        const pinCount = pinnedTokens.size + pinnedFonts.size;
        const pinNote =
          pinCount > 0 ? formatMsg(m.toasts.pinnedSuffix, { count: pinCount }) : "";
        flash(`${title}${detail}${pinNote}`);
      }
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err));
    }
  }, [
    applyPinnedOverrides,
    autoLoadThemeFonts,
    flash,
    locks,
    m.toasts.pinnedSuffix,
    pinnedFonts.size,
    pinnedTokens.size,
    shuffleMood,
    state,
    syncState,
    zhChrome,
  ]);

  const handleRerollDimension = useCallback(
    (dim: keyof ThemeLocks) => {
      const wasm = wasmRef.current;
      if (!wasm || !state) return;
      seedRef.current = (seedRef.current + 0x9e37_79b9_7f4a_7c15n) & 0xffff_ffff_ffff_ffffn;
      try {
        const shuffled: BuilderState = JSON.parse(
          wasm.shuffle_theme(
            state.toml,
            state.dark,
            seedRef.current,
            JSON.stringify({ ...locks, mood: shuffleMood, reroll: dim }),
          ),
        );
        const next = applyPinnedOverrides(wasm, state, shuffled);
        setUndoStack((u) => [...u.slice(-60), state.toml]);
        setRedoStack([]);
        setPicker(null);
        syncState(next);
        if (dim === "fonts") {
          void autoLoadThemeFonts(next);
        }
        const dimLabel = m.locks[dim] ?? dim;
        flash(formatMsg(m.toasts.rerolled, { name: dimLabel }));
      } catch (err) {
        flash(err instanceof Error ? err.message : String(err));
      }
    },
    [applyPinnedOverrides, autoLoadThemeFonts, flash, locks, m.locks, m.toasts.rerolled, shuffleMood, state, syncState],
  );

  const handleUndo = useCallback(() => {
    const wasm = wasmRef.current;
    if (!wasm || !state || undoStack.length === 0) return;
    const prevToml = undoStack[undoStack.length - 1];
    try {
      const next: BuilderState = JSON.parse(wasm.apply_theme_toml(prevToml, state.dark));
      setUndoStack((u) => u.slice(0, -1));
      setRedoStack((r) => [...r, state.toml]);
      setPicker(null);
      syncState(next);
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err));
    }
  }, [flash, state, syncState, undoStack]);

  const handleRedo = useCallback(() => {
    const wasm = wasmRef.current;
    if (!wasm || !state || redoStack.length === 0) return;
    const nextToml = redoStack[redoStack.length - 1];
    try {
      const next: BuilderState = JSON.parse(wasm.apply_theme_toml(nextToml, state.dark));
      setRedoStack((r) => r.slice(0, -1));
      setUndoStack((u) => [...u, state.toml]);
      setPicker(null);
      syncState(next);
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err));
    }
  }, [flash, redoStack, state, syncState]);

  const handleReset = useCallback(() => {
    const wasm = wasmRef.current;
    if (!wasm || !baseline) return;
    try {
      const next: BuilderState = JSON.parse(wasm.apply_theme_toml(baseline.toml, baseline.dark));
      setUndoStack((u) => (state ? [...u.slice(-60), state.toml] : u));
      setRedoStack([]);
      setPicker(null);
      syncState(next);
      flash(m.toasts.resetBaseline);
    } catch (err) {
      flash(err instanceof Error ? err.message : String(err));
    }
  }, [baseline, flash, m.toasts.resetBaseline, state, syncState]);

  const handleSaveTheme = useCallback(
    (name: string) => {
      if (!state) return;
      const entry: SavedThemeEntry = {
        id: `saved.${Date.now()}`,
        name,
        dark: state.dark,
        toml: state.toml,
        surface: state.resolved.palette.editor_bg ?? state.palette.card,
        accent: state.resolved.palette.accent ?? state.palette.accent,
        savedAt: Date.now(),
      };
      const updated = [entry, ...savedThemes.filter((item) => item.name !== name)];
      setSavedThemes(updated);
      persistSavedThemes(updated);
      setActivePresetLabel(name);
      setBaseline(state);
      flash(formatMsg(m.toasts.savedTheme, { name }));
    },
    [flash, m.toasts.savedTheme, savedThemes, state],
  );

  const handleDeleteSaved = useCallback(
    (id: string) => {
      const updated = savedThemes.filter((item) => item.id !== id);
      setSavedThemes(updated);
      persistSavedThemes(updated);
    },
    [savedThemes],
  );

  const handleSceneChange = useCallback(
    (nextScene: PreviewScene) => {
      setScene(nextScene);
      const wasm = wasmRef.current;
      if (!wasm) return;
      const loaded = activeWorkspaceRef.current;
      if (loaded && loaded.locale === locale) {
        try {
          const target = loaded.ws.scenes[nextScene];
          wasm.open_workspace_file(target.path, target.mode);
          setRepaintSignal((n) => n + 1);
        } catch (err) {
          flash(err instanceof Error ? err.message : String(err));
        }
        return;
      }
      const seq = localeSeqRef.current;
      void loadSpecimenWorkspace(locale)
        .then((ws) => {
          if (seq !== localeSeqRef.current) return;
          activeWorkspaceRef.current = { locale, ws };
          const target = ws.scenes[nextScene];
          wasm.open_workspace_file(target.path, target.mode);
          setRepaintSignal((n) => n + 1);
        })
        .catch((err) => {
          flash(err instanceof Error ? err.message : String(err));
        });
    },
    [flash, locale],
  );

  const handleSelectLocale = useCallback(
    (nextLocale: BuilderLocale) => {
      setLocaleMenuOpen(false);
      if (nextLocale === locale) return;
      setLocale(nextLocale);
      const url = new URL(window.location.href);
      url.searchParams.set("lang", nextLocale);
      window.history.replaceState(window.history.state, "", url);
      const wasm = wasmRef.current;
      const mod = wasmModRef.current;
      if (!wasm || !mod) return;
      try {
        void syncCanvasLocale(nextLocale, scene, wasm, mod);
      } catch (err) {
        flash(err instanceof Error ? err.message : String(err));
      }
    },
    [flash, locale, scene, syncCanvasLocale],
  );

  const handleApplySource = useCallback(
    (rawToml: string, origin: "source" | "import"): BuilderState | string => {
      const wasm = wasmRef.current;
      if (!wasm || !state) return "Preview engine not ready";
      try {
        const next: BuilderState = JSON.parse(wasm.apply_theme_toml(rawToml, state.dark));
        if (origin === "import") {
          setActivePresetId(null);
          setActivePresetLabel(next.meta.name);
          setPicker(null);
          setUndoStack([]);
        } else {
          setUndoStack((u) => [...u.slice(-60), state.toml]);
        }
        setRedoStack([]);
        syncState(next, origin === "import");
        void autoLoadThemeFonts(next);
        flash(m.toasts.tomlApplied);
        return next;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (origin === "source") setSourceError(msg);
        return msg;
      }
    },
    [autoLoadThemeFonts, flash, m.toasts.tomlApplied, state, syncState],
  );

  const handleInspectPickToken = useCallback(
    (tokenId: string) => {
      const found = findTokenById(tokenId);
      if (!found) {
        flash(formatMsg(m.toasts.tokenNotFound, { id: tokenId }));
        return;
      }
      setSearch("");
      setModifiedOnly(false);
      setSidebarTab(found.tab);
      setOpenGroups((prev) => ({ ...prev, [found.groupId]: true }));
      setFlashedTokenId(found.token.id);
      window.setTimeout(() => setFlashedTokenId(null), 1200);
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const row = document.querySelector(`[data-token-id="${CSS.escape(found.token.id)}"]`);
          if (row instanceof HTMLElement) {
            row.scrollIntoView({ behavior: "smooth", block: "center" });
            const swatch = row.querySelector(".tb-swatch-btn");
            if (swatch instanceof HTMLElement) {
              setPicker({ token: found.token, anchorRect: swatch.getBoundingClientRect() });
            }
          }
        }, 60);
      });
    },
    [flash, m.toasts.tokenNotFound],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        if (target.tagName === "TEXTAREA" || target.isContentEditable) return;
        if (target.tagName === "INPUT") {
          const type = (target as HTMLInputElement).type.toLowerCase();
          if (
            type === "text" ||
            type === "search" ||
            type === "url" ||
            type === "email" ||
            type === "password" ||
            type === "number" ||
            type === "tel"
          ) {
            return;
          }
        }
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleRedo, handleUndo]);

  const allGroups: TokenGroupDef[] = useMemo(() => {
    if (sidebarTab === "interface") return INTERFACE_GROUPS;
    if (sidebarTab === "syntax") return SYNTAX_GROUPS;
    if (sidebarTab === "markdown") return MARKDOWN_GROUPS;
    return [];
  }, [sidebarTab]);

  const modifiedCount = useMemo(() => {
    if (!state || !baseline) return 0;
    const every = [...INTERFACE_GROUPS, ...SYNTAX_GROUPS, ...MARKDOWN_GROUPS];
    let count = 0;
    for (const g of every) {
      for (const tok of g.tokens) {
        if (isModified(tok, state, baseline)) count += 1;
      }
    }
    return count;
  }, [baseline, state]);

  const hasChanges = Boolean(state && baseline && state.toml !== baseline.toml);
  const sourceChanged = Boolean(state && state.toml !== sourceDraft);

  // React state updates are deferred. Use the returned snapshot for this same click.
  function prepareTheme(): BuilderState | null {
    if (!sourceChanged) return state;
    const result = handleApplySource(sourceDraft, "source");
    if (typeof result !== "string") return result;
    setSidebarTab("source");
    return null;
  }

  async function handleShare() {
    const current = prepareTheme();
    if (!current) return;
    const hash = await encodeShareHash(current.toml, current.dark);
    if (!hash) {
      flash(m.toasts.shareTooLarge);
      return;
    }
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    window.history.replaceState(null, "", hash);
    try {
      await navigator.clipboard.writeText(url);
      flash(m.toasts.shareCopied);
    } catch {
      flash(m.toasts.shareInUrl);
    }
  }

  // Some browsers reuse an open builder tab for links that differ only by fragment.
  useEffect(() => {
    const onLink = (event: HashChangeEvent) => {
      const instance = wasmRef.current;
      if (!instance || !window.location.hash.startsWith("#from=plinth&")) return;
      if ((hasChanges || sourceChanged) && !window.confirm(m.modals.replaceDraft)) {
        window.history.replaceState(null, "", event.oldURL);
        return;
      }
      void loadLinkedTheme(instance);
    };
    window.addEventListener("hashchange", onLink);
    return () => window.removeEventListener("hashchange", onLink);
  }, [hasChanges, loadLinkedTheme, m.modals.replaceDraft, sourceChanged]);

  const query = search.trim().toLowerCase();

  const tokenLabel = useCallback(
    (tok: ColorTokenDef) => m.tokens[tok.id as keyof typeof m.tokens] ?? tok.en,
    [m.tokens],
  );
  const groupLabel = useCallback(
    (groupId: string, fallback: string) =>
      m.groups[groupId as keyof typeof m.groups] ?? fallback,
    [m.groups],
  );
  const fontSlotLabel = useCallback(
    (slot: FontSlotKey, fallback: string) =>
      m.fontSlots[slot as keyof typeof m.fontSlots] ?? fallback,
    [m.fontSlots],
  );

  const filteredGroups = useMemo(() => {
    if (!state) return [];
    return allGroups
      .map((group) => {
        const tokens = group.tokens.filter((tok) => {
          if (modifiedOnly && !isModified(tok, state, baseline)) return false;
          if (!query) return true;
          return (
            tok.en.toLowerCase().includes(query) ||
            tok.zh.toLowerCase().includes(query) ||
            tokenLabel(tok).toLowerCase().includes(query) ||
            tok.tomlKey.toLowerCase().includes(query)
          );
        });
        return { ...group, tokens };
      })
      .filter((g) => g.tokens.length > 0);
  }, [allGroups, baseline, modifiedOnly, query, state, tokenLabel]);

  const auditSummary = useMemo(() => {
    if (!state) return { errors: 0, lowContrast: 0, total: 0 };
    const { errors, contrast_ratios } = state.diagnostics;
    const lowContrast = contrast_ratios.filter((r) => r.ratio < r.minimum).length;
    return { errors: errors.length, lowContrast, total: contrast_ratios.length };
  }, [state]);

  const lockedCount = useMemo(
    () => Object.values(locks).filter(Boolean).length,
    [locks],
  );
  const pinnedCount = pinnedTokens.size + pinnedFonts.size;
  const totalLockedCount = lockedCount + pinnedCount;

  const renderGroupLock = (groupId: string) => {
    const dim = GROUP_LOCK_DIM[groupId];
    if (!dim) return null;
    const locked = Boolean(locks[dim]);
    const dimLabel = m.locks[dim] ?? dim;
    const label = formatMsg(locked ? m.sidebar.unlockGroup : m.sidebar.lockGroup, {
      name: dimLabel,
    });
    return (
      <IconTooltip label={label}>
        <button
          type="button"
          className="tb-group-lock"
          data-locked={locked}
          aria-pressed={locked}
          aria-label={label}
          onClick={() => setLocks((prev) => ({ ...prev, [dim]: !prev[dim] }))}
        >
          {locked ? <Lock size={12} /> : <Unlock size={12} />}
        </button>
      </IconTooltip>
    );
  };

  const toggleGroup = (id: string, open: boolean) =>
    setOpenGroups((prev) => ({ ...prev, [id]: open }));

  const copyTokenValue = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    flash(formatMsg(m.toasts.copied, { text }));
  };

  const filteredBuiltins = useMemo(() => {
    const q = presetSearch.trim().toLowerCase();
    if (!q) return builtins;
    return builtins.filter(
      (b) => b.name.toLowerCase().includes(q) || b.id.toLowerCase().includes(q),
    );
  }, [builtins, presetSearch]);

  return (
    <SkulletProvider
      mode="light"
      theme={{
        animation: "shimmer",
        speed: "fast",
        radius: "4px",
        light: {
          base: "rgba(24, 24, 27, 0.08)",
          highlight: "rgba(255, 255, 255, 0.72)",
        },
        dark: {
          base: "rgba(255, 255, 255, 0.09)",
          highlight: "rgba(255, 255, 255, 0.14)",
        },
      }}
    >
      <div className="tb-root">
      {/* Left Inspector Sidebar */}
      <aside className="tb-sidebar">
        <Tabs
          value={sidebarTab}
          onValueChange={(next) => {
            if (
              next === "interface" ||
              next === "syntax" ||
              next === "markdown" ||
              next === "source"
            ) {
              if (sourceChanged && next !== "source" && !prepareTheme()) return;
              setSidebarTab(next);
              setPicker(null);
            }
          }}
        >
          <TabsList className="grid h-[46px] grid-cols-4 shrink-0">
            {(
              [
                ["interface", m.tabs.interface],
                ["syntax", m.tabs.syntax],
                ["markdown", m.tabs.markdown],
                ["source", m.tabs.source],
              ] as const
            ).map(([id, label]) => (
              <TabsTab key={id} value={id} className="h-full truncate px-1 py-0 text-[12px]">
                {label}
              </TabsTab>
            ))}
          </TabsList>
        </Tabs>

        {sidebarTab !== "source" ? (
          <>
            <div className="flex items-center gap-1.5 border-b border-[#ededf0] px-2.5 py-2 shrink-0">
              <InputGroup>
                <Search size={13} className="shrink-0" />
                <Input
                  type="text"
                  value={search}
                  placeholder={m.sidebar.searchPlaceholder}
                  className="h-full border-0 bg-transparent px-0 text-[12.5px] shadow-none focus-visible:ring-0"
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label={m.sidebar.clearSearch}
                    onClick={() => setSearch("")}
                  >
                    <X size={13} />
                  </Button>
                )}
              </InputGroup>
              <IconTooltip label={m.sidebar.modifiedOnly}>
                <Button
                  variant="outline"
                  aria-label={m.sidebar.modifiedOnly}
                  data-active={modifiedOnly}
                  className="h-[30px] w-[46px] shrink-0 justify-center gap-1 px-0 text-[11.5px] tabular-nums text-muted-foreground data-[active=true]:border-brand data-[active=true]:bg-brand-soft data-[active=true]:text-brand"
                  onClick={() => setModifiedOnly((v) => !v)}
                >
                  <Filter size={12} />
                  {modifiedCount > 0 && <span>{modifiedCount}</span>}
                </Button>
              </IconTooltip>
            </div>

            <div className="tb-sidebar-scroll">
              {!state ? (
                <Skeleton
                  loading
                  className="tb-sidebar-skeleton"
                  label={m.sidebar.loadingTokens}
                >
                  <section className="tb-group">
                    <div className="tb-group-head">
                      <div className="tb-skeleton-group-head flex-1">
                        <span>{groupLabel("core-palette", "Core Palette")}</span>
                        <span className="tb-group-count">11</span>
                      </div>
                    </div>
                    <div className="tb-group-body">
                      {(
                        [
                          ["palette.frame", "#FAFAFA"],
                          ["palette.card", "#FFFFFF"],
                          ["palette.popup", "#FFFFFF"],
                          ["palette.text", "#333333"],
                          ["palette.text_muted", "#737373"],
                          ["palette.text_dim", "#A0A4AC"],
                          ["palette.accent", "#3975B1"],
                          ["palette.accent_fill", "#3673B2"],
                          ["palette.selection", "#CFE2F8"],
                          ["palette.error", "#C2373A"],
                        ] as const
                      ).map(([key, hex]) => (
                        <div key={key} className="tb-token-row">
                          <div className="tb-token-meta">
                            <div className="tb-token-label">
                              <span className="truncate">
                                {m.tokens[key as keyof typeof m.tokens] ?? key}
                              </span>
                            </div>
                            <span className="tb-token-key">{key}</span>
                          </div>
                          <div className="tb-token-control">
                            <span className="tb-hex-chip">{hex}</span>
                            <span
                              className="tb-swatch-btn"
                              {...{ "skullet-block": "" }}
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                  {(
                    [
                      ["surfaces-bars", "Surfaces & Bars", 8],
                      ["borders-controls", "Borders & Controls", 9],
                      ["interactive", "Interactive", 10],
                      ["editor-chrome", "Editor Chrome", 12],
                    ] as const
                  ).map(([gid, fallback, count]) => (
                    <section key={gid} className="tb-group">
                      <div className="tb-group-head">
                        <div className="tb-skeleton-group-head flex-1">
                          <span>{groupLabel(gid, fallback)}</span>
                          <span className="tb-group-count">{count}</span>
                        </div>
                      </div>
                    </section>
                  ))}
                </Skeleton>
              ) : (
                <>
                  {/* Font Pairings & Font Library Entry on Typography Tab */}
                  {sidebarTab === "markdown" && !query && !modifiedOnly && (
                    <section className="tb-group">
                      <Collapsible
                        open={Boolean(openGroups["md-fonts"])}
                        onOpenChange={(open) => toggleGroup("md-fonts", open)}
                      >
                        <div className="tb-group-head">
                          <CollapsibleTrigger className="flex-1 min-w-0">
                            <span className="inline-flex items-center gap-1.5">
                              {openGroups["md-fonts"] ? (
                                <ChevronDown size={13} />
                              ) : (
                                <ChevronRight size={13} />
                              )}
                              {groupLabel("md-fonts", "Fonts & Pairings")}
                            </span>
                            {loadingFont && <Loader2 size={12} className="animate-spin text-brand" />}
                          </CollapsibleTrigger>
                          {renderGroupLock("md-fonts")}
                        </div>
                        <CollapsiblePanel className="tb-group-body">
                          <div className="tb-pairing-grid">
                            {FONT_PAIRINGS.map((pair) => (
                              <button
                                key={pair.id}
                                type="button"
                                className="tb-pairing-chip"
                                disabled={loadingFont !== null}
                                onClick={() => void handleApplyPairing(pair)}
                              >
                                <span className="text-[11.5px] font-semibold text-foreground">
                                  {m.fontPairings[pair.id as keyof typeof m.fontPairings] ?? pair.labelEn}
                                </span>
                                <span className="max-w-full truncate text-[10px] text-muted-foreground">
                                  {pair.body} · {pair.mono}
                                </span>
                              </button>
                            ))}
                          </div>

                          <div className="tb-font-slot-list">
                            {FONT_SLOTS.map(({ key: slot, en }) => {
                              const currentVal = state.typography[slot]?.[0] ?? "";
                              const isFontPinned = pinnedFonts.has(slot);
                              const slotName = fontSlotLabel(slot, en);
                              return (
                                <div key={slot} className="tb-font-slot-row">
                                  <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                                    {slotName}
                                  </span>
                                  <div className="flex items-center gap-1 min-w-0">
                                    <button
                                      type="button"
                                      className="tb-pin-btn"
                                      data-pinned={isFontPinned}
                                      aria-pressed={isFontPinned}
                                      aria-label={formatMsg(
                                        isFontPinned ? m.sidebar.unpinToken : m.sidebar.pinToken,
                                        { name: slotName },
                                      )}
                                      onClick={() => togglePinFont(slot)}
                                    >
                                      {isFontPinned ? <Lock size={11} /> : <Unlock size={11} />}
                                    </button>
                                    <button
                                      type="button"
                                      className="inline-flex min-w-0 items-center gap-1 rounded-[4px] border-0 bg-transparent px-0.5 py-0.5 text-[11.5px] font-semibold text-foreground cursor-pointer hover:text-brand"
                                      onClick={() => {
                                        setFontModalSlot(slot);
                                        setModal("fonts");
                                      }}
                                    >
                                      <span className="truncate max-w-[116px]">
                                        {currentVal || m.sidebar.default}
                                      </span>
                                      <ChevronRight size={12} className="opacity-45 shrink-0" />
                                    </button>
                                    {currentVal && (
                                      <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        className="h-4 w-4 text-muted-foreground hover:text-foreground"
                                        aria-label={m.sidebar.clear}
                                        onClick={() => applyPatch({ typography: { [slot]: null } })}
                                      >
                                        <X size={11} />
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <Button
                            variant="outline"
                            className="mx-2 mt-1 mb-0.5 h-[30px] w-[calc(100%-16px)] text-[11.5px] font-semibold hover:border-brand hover:bg-brand-soft hover:text-brand"
                            onClick={() => {
                              setFontModalSlot("body_font");
                              setModal("fonts");
                            }}
                          >
                            <Search size={12} />
                            {formatMsg(m.sidebar.browseAllFonts, { count: FONT_COUNT })}
                          </Button>

                          <label className="tb-font-upload">
                            <Upload size={12} />
                            {m.sidebar.uploadLocalFont}
                            <input
                              type="file"
                              accept=".ttf,.otf,.ttc"
                              className="sr-only"
                              onChange={(e) => {
                                void handleUploadLocalFont(e.target.files?.[0]);
                                e.currentTarget.value = "";
                              }}
                            />
                          </label>
                        </CollapsiblePanel>
                      </Collapsible>
                    </section>
                  )}

                  {filteredGroups.length === 0 && (
                    <div className="p-6 text-center text-xs text-muted-foreground">
                      {m.sidebar.noMatchingTokens}
                    </div>
                  )}

                  {filteredGroups.map((group) => {
                    const isOpen =
                      Boolean(query) || modifiedOnly || Boolean(openGroups[group.id]);
                    return (
                      <section key={group.id} className="tb-group">
                        <Collapsible
                          open={isOpen}
                          onOpenChange={(open) => {
                            if (!query && !modifiedOnly) toggleGroup(group.id, open);
                          }}
                        >
                          <div className="tb-group-head">
                            <CollapsibleTrigger className="flex-1 min-w-0">
                              <span className="inline-flex items-center gap-1.5">
                                {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                                {groupLabel(group.id, group.en)}
                              </span>
                              <span className="inline-flex items-center gap-2">
                                {group.id === "ansi" && state.ansi && (
                                  <span
                                    className="text-[10.5px] font-normal text-brand hover:underline"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      applyPatch({ ansi: null });
                                    }}
                                  >
                                    {m.sidebar.reset}
                                  </span>
                                )}
                                <span className="tb-group-count">{group.tokens.length}</span>
                              </span>
                            </CollapsibleTrigger>
                            {renderGroupLock(group.id)}
                          </div>

                          <CollapsiblePanel className="tb-group-body">
                            {group.tokens.map((tok) => {
                              const raw = tok.getRaw(state);
                              const resolved = tok.getResolved(state);
                              const linked = raw?.startsWith("$") ?? false;
                              const mod = isModified(tok, state, baseline);
                              const open = picker?.token.id === tok.id;
                              const isPinned = pinnedTokens.has(tok.id);
                              const name = tokenLabel(tok);
                              return (
                                <div
                                  key={tok.id}
                                  data-token-id={tok.id}
                                  data-flash={flashedTokenId === tok.id}
                                  className="tb-token-row"
                                  data-open={open}
                                >
                                  <div className="tb-token-meta">
                                    <div className="tb-token-label">
                                      {mod && <span className="tb-mod-dot" />}
                                      <span className="truncate">{name}</span>
                                    </div>
                                    <button
                                      type="button"
                                      className="tb-token-key"
                                      title={m.sidebar.copyTokenKey}
                                      onClick={() => copyTokenValue(tok.tomlKey)}
                                    >
                                      {tok.tomlKey}
                                    </button>
                                  </div>

                                  <div className="tb-token-control">
                                    <button
                                      type="button"
                                      className="tb-pin-btn"
                                      data-pinned={isPinned}
                                      aria-pressed={isPinned}
                                      aria-label={formatMsg(
                                        isPinned ? m.sidebar.unpinToken : m.sidebar.pinToken,
                                        { name },
                                      )}
                                      onClick={() => togglePinToken(tok.id)}
                                    >
                                      {isPinned ? <Lock size={11} /> : <Unlock size={11} />}
                                    </button>
                                    <button
                                      type="button"
                                      className="tb-hex-chip"
                                      data-linked={linked}
                                      title={linked ? `${raw} → ${resolved}` : m.sidebar.copyHex}
                                      onClick={() => copyTokenValue(linked && raw ? raw : resolved)}
                                    >
                                      {linked && raw ? raw : resolved}
                                    </button>
                                    <button
                                      type="button"
                                      className="tb-swatch-btn"
                                      aria-label={name}
                                      onClick={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        setPicker({ token: tok, anchorRect: rect });
                                      }}
                                    >
                                      <span
                                        className="tb-swatch-fill"
                                        style={{ backgroundColor: resolved }}
                                      />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </CollapsiblePanel>
                        </Collapsible>
                      </section>
                    );
                  })}

                  {/* Geometry controls on Interface tab */}
                  {sidebarTab === "interface" && !query && !modifiedOnly && (
                    <section className="tb-group">
                      <Collapsible
                        open={Boolean(openGroups["layout-geometry"])}
                        onOpenChange={(open) => toggleGroup("layout-geometry", open)}
                      >
                        <div className="tb-group-head">
                          <CollapsibleTrigger className="flex-1 min-w-0">
                            <span className="inline-flex items-center gap-1.5">
                              {openGroups["layout-geometry"] ? (
                                <ChevronDown size={13} />
                              ) : (
                                <ChevronRight size={13} />
                              )}
                              {groupLabel("layout-geometry", "Window Geometry")}
                            </span>
                          </CollapsibleTrigger>
                          {renderGroupLock("layout-geometry")}
                        </div>
                        <CollapsiblePanel className="tb-group-body">
                          <div className="tb-control-row">
                            <label>{m.sidebar.tintedTab}</label>
                            <Switch
                              checked={state.palette.tinted_tab ?? true}
                              onCheckedChange={(checked) =>
                                applyPatch({ palette: { tinted_tab: checked } })
                              }
                            />
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.tabsInside}</label>
                            <Switch
                              checked={state.layout.tabs_inside ?? false}
                              onCheckedChange={(checked) =>
                                applyPatch({ layout: { tabs_inside: checked } })
                              }
                            />
                          </div>
                          {(
                            [
                              ["surface_inset", m.sidebar.surfaceInset, 0, 20, state.layout.surface_inset ?? 8],
                              ["surface_radius", m.sidebar.surfaceRadius, 0, 24, state.layout.surface_radius ?? 10],
                              ["surface_gap", m.sidebar.surfaceGap, 0, 20, state.layout.surface_gap ?? 8],
                              ["control_radius", m.sidebar.controlRadius, 0, 14, state.layout.control_radius ?? 6],
                              ["tab_radius", m.sidebar.tabRadius, 0, 14, state.layout.tab_radius ?? 8],
                              ["page_padding", m.sidebar.pagePadding, 16, 80, state.layout.page_padding ?? 40],
                            ] as const
                          ).map(([key, label, min, max, val]) => (
                            <div key={key} className="tb-control-row">
                              <label>{label}</label>
                              <div className="tb-slider-ctrl">
                                <Slider
                                  min={min}
                                  max={max}
                                  value={val}
                                  aria-label={label}
                                  onValueChange={(next) =>
                                    handleSliderChange({ layout: { [key]: next } })
                                  }
                                  onValueCommit={handleSliderCommit}
                                />
                                <span className="tb-slider-val">{val}px</span>
                              </div>
                            </div>
                          ))}
                          <div className="tb-control-row">
                            <label>{m.sidebar.windowFrame}</label>
                            <CompactSelect
                              aria-label={m.sidebar.windowFrame}
                              value={state.layout.window_frame ?? ""}
                              onValueChange={(val) =>
                                applyPatch({ layout: { window_frame: val || null } })
                              }
                              options={[
                                { value: "", label: m.sidebar.default },
                                { value: "islands", label: "Islands" },
                                { value: "docked", label: "Docked" },
                                { value: "classic", label: "Classic" },
                              ]}
                            />
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.borderStyle}</label>
                            <CompactSelect
                              aria-label={m.sidebar.borderStyle}
                              value={state.layout.surface_border_style ?? ""}
                              onValueChange={(val) =>
                                applyPatch({ layout: { surface_border_style: val || null } })
                              }
                              options={[
                                { value: "", label: m.sidebar.default },
                                { value: "solid", label: "Solid" },
                                { value: "double", label: "Double" },
                                { value: "dashed", label: "Dashed" },
                                { value: "bevel_raised", label: "Bevel Raised" },
                                { value: "bevel_sunken", label: "Bevel Sunken" },
                              ]}
                            />
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.cardBorderWidth}</label>
                            <div className="tb-slider-ctrl">
                              <Slider
                                min={0}
                                max={6}
                                step={0.5}
                                value={state.layout.card_border_width ?? 1}
                                aria-label={m.sidebar.cardBorderWidth}
                                onValueChange={(next) =>
                                  handleSliderChange({ layout: { card_border_width: next } })
                                }
                                onValueCommit={handleSliderCommit}
                              />
                              <span className="tb-slider-val">
                                {(state.layout.card_border_width ?? 1).toFixed(1)}px
                              </span>
                            </div>
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.windowControls}</label>
                            <CompactSelect
                              aria-label={m.sidebar.windowControls}
                              value={state.layout.window_controls ?? ""}
                              onValueChange={(val) =>
                                applyPatch({ layout: { window_controls: val || null } })
                              }
                              options={[
                                { value: "", label: m.sidebar.default },
                                { value: "macos", label: "macOS" },
                                { value: "monochrome", label: "Monochrome" },
                                { value: "classic", label: "Classic" },
                                { value: "hidden", label: "Hidden" },
                              ]}
                            />
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.surfacePattern}</label>
                            <CompactSelect
                              aria-label={m.sidebar.surfacePattern}
                              value={state.layout.surface_pattern ?? ""}
                              onValueChange={(val) =>
                                applyPatch({ layout: { surface_pattern: val || null } })
                              }
                              options={[
                                { value: "", label: m.sidebar.default },
                                { value: "none", label: "None" },
                                { value: "dots", label: "Dots" },
                                { value: "grid", label: "Grid" },
                                { value: "ruled", label: "Ruled" },
                                { value: "grain", label: "Grain" },
                                { value: "scanlines", label: "Scanlines" },
                              ]}
                            />
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.outlineMinimap}</label>
                            <CompactSelect
                              aria-label={m.sidebar.outlineMinimap}
                              value={state.layout.outline_minimap ?? ""}
                              onValueChange={(val) =>
                                applyPatch({ layout: { outline_minimap: val || null } })
                              }
                              options={[
                                { value: "", label: m.sidebar.default },
                                { value: "auto", label: "Auto" },
                                { value: "hidden", label: "Hidden" },
                              ]}
                            />
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.density}</label>
                            <CompactSelect
                              aria-label={m.sidebar.density}
                              value={state.layout.density ?? ""}
                              onValueChange={(val) =>
                                applyPatch({ layout: { density: val || null } })
                              }
                              options={[
                                { value: "", label: m.sidebar.default },
                                { value: "compact", label: m.sidebar.densityCompact },
                                { value: "comfortable", label: m.sidebar.densityComfortable },
                                { value: "spacious", label: m.sidebar.densitySpacious },
                              ]}
                            />
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.cardShadow}</label>
                            <CompactSelect
                              aria-label={m.sidebar.cardShadow}
                              value={state.layout.card_shadow ?? ""}
                              onValueChange={(val) =>
                                applyPatch({ layout: { card_shadow: val || null } })
                              }
                              options={[
                                { value: "", label: m.sidebar.default },
                                { value: "none", label: m.sidebar.shadowNone },
                                { value: "subtle", label: m.sidebar.shadowSubtle },
                                { value: "elevated", label: m.sidebar.shadowElevated },
                                { value: "hard", label: m.sidebar.shadowHard },
                                ...(state.layout.card_shadow === "custom"
                                  ? [{ value: "custom", label: m.sidebar.shadowCustom }]
                                  : []),
                              ]}
                            />
                          </div>
                          <div className="tb-control-row">
                            <label>{m.sidebar.tabStyle}</label>
                            <CompactSelect
                              aria-label={m.sidebar.tabStyle}
                              value={state.layout.tab_style ?? ""}
                              onValueChange={(val) =>
                                applyPatch({ layout: { tab_style: val || null } })
                              }
                              options={[
                                { value: "", label: m.sidebar.default },
                                { value: "joined", label: m.sidebar.tabJoined },
                                { value: "pill", label: m.sidebar.tabPill },
                              ]}
                            />
                          </div>
                        </CollapsiblePanel>
                      </Collapsible>
                    </section>
                  )}

                  {/* Rhythm, Headings, Element style controls on Markdown tab */}
                  {sidebarTab === "markdown" && !query && !modifiedOnly && (
                    <>
                      <section className="tb-group">
                        <Collapsible
                          open={Boolean(openGroups["md-rhythm"])}
                          onOpenChange={(open) => toggleGroup("md-rhythm", open)}
                        >
                          <div className="tb-group-head">
                            <CollapsibleTrigger className="flex-1 min-w-0">
                              <span className="inline-flex items-center gap-1.5">
                                {openGroups["md-rhythm"] ? (
                                  <ChevronDown size={13} />
                                ) : (
                                  <ChevronRight size={13} />
                                )}
                                {groupLabel("md-rhythm", "Reading Rhythm")}
                              </span>
                            </CollapsibleTrigger>
                            {renderGroupLock("md-rhythm")}
                          </div>
                          <CollapsiblePanel className="tb-group-body">
                            <div className="tb-control-row">
                              <label>{m.sidebar.fontSize}</label>
                              <div className="tb-slider-ctrl">
                                <Slider
                                  min={12}
                                  max={24}
                                  step={0.5}
                                  value={state.typography.font_size ?? 15}
                                  aria-label={m.sidebar.fontSize}
                                  onValueChange={(next) =>
                                    handleSliderChange({ typography: { font_size: next } })
                                  }
                                  onValueCommit={handleSliderCommit}
                                />
                                <span className="tb-slider-val">
                                  {(state.typography.font_size ?? 15).toFixed(1)}
                                </span>
                              </div>
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.lineHeight}</label>
                              <div className="tb-slider-ctrl">
                                <Slider
                                  min={1.2}
                                  max={2.2}
                                  step={0.05}
                                  value={state.typography.line_height ?? 1.5}
                                  aria-label={m.sidebar.lineHeight}
                                  onValueChange={(next) =>
                                    handleSliderChange({ typography: { line_height: next } })
                                  }
                                  onValueCommit={handleSliderCommit}
                                />
                                <span className="tb-slider-val">
                                  {(state.typography.line_height ?? 1.5).toFixed(2)}
                                </span>
                              </div>
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.paragraphGap}</label>
                              <div className="tb-slider-ctrl">
                                <Slider
                                  min={0.2}
                                  max={2.0}
                                  step={0.05}
                                  value={state.typography.paragraph_gap ?? 0.5}
                                  aria-label={m.sidebar.paragraphGap}
                                  onValueChange={(next) =>
                                    handleSliderChange({ typography: { paragraph_gap: next } })
                                  }
                                  onValueCommit={handleSliderCommit}
                                />
                                <span className="tb-slider-val">
                                  {(state.typography.paragraph_gap ?? 0.5).toFixed(2)}em
                                </span>
                              </div>
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.contentWidth}</label>
                              <div className="tb-slider-ctrl">
                                <Slider
                                  min={480}
                                  max={960}
                                  step={10}
                                  value={state.typography.content_width ?? 720}
                                  aria-label={m.sidebar.contentWidth}
                                  onValueChange={(next) =>
                                    handleSliderChange({ typography: { content_width: next } })
                                  }
                                  onValueCommit={handleSliderCommit}
                                />
                                <span className="tb-slider-val">
                                  {state.typography.content_width ?? 720}
                                </span>
                              </div>
                            </div>
                          </CollapsiblePanel>
                        </Collapsible>
                      </section>

                      <section className="tb-group">
                        <Collapsible
                          open={Boolean(openGroups["md-headings"])}
                          onOpenChange={(open) => toggleGroup("md-headings", open)}
                        >
                          <div className="tb-group-head">
                            <CollapsibleTrigger className="flex-1 min-w-0">
                              <span className="inline-flex items-center gap-1.5">
                                {openGroups["md-headings"] ? (
                                  <ChevronDown size={13} />
                                ) : (
                                  <ChevronRight size={13} />
                                )}
                                {groupLabel("md-headings", "Headings")}
                              </span>
                            </CollapsibleTrigger>
                            {renderGroupLock("md-headings")}
                          </div>
                          <CollapsiblePanel className="tb-group-body">
                            <div className="tb-control-row">
                              <label>{m.sidebar.headingsWeight}</label>
                              <CompactSelect
                                aria-label={m.sidebar.headingsWeight}
                                value={
                                  state.elements.headings_weight
                                    ? String(state.elements.headings_weight)
                                    : ""
                                }
                                onValueChange={(val) =>
                                  applyPatch({
                                    elements: {
                                      headings_weight: val ? Number(val) : null,
                                    },
                                  })
                                }
                                options={[
                                  { value: "", label: m.sidebar.default },
                                  { value: "400", label: "400 Regular" },
                                  { value: "500", label: "500 Medium" },
                                  { value: "600", label: "600 Semibold" },
                                  { value: "700", label: "700 Bold" },
                                ]}
                              />
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.headingsAlign}</label>
                              <CompactSelect
                                aria-label={m.sidebar.headingsAlign}
                                value={state.elements.headings_align ?? ""}
                                onValueChange={(val) =>
                                  applyPatch({
                                    elements: { headings_align: val || null },
                                  })
                                }
                                options={[
                                  { value: "", label: m.sidebar.default },
                                  { value: "left", label: m.sidebar.alignLeft },
                                  { value: "center", label: m.sidebar.alignCenter },
                                ]}
                              />
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.h1Scale}</label>
                              <div className="tb-slider-ctrl">
                                <Slider
                                  min={1.4}
                                  max={2.6}
                                  step={0.05}
                                  value={state.elements.h1?.scale ?? 2.0}
                                  aria-label={m.sidebar.h1Scale}
                                  onValueChange={(next) =>
                                    handleSliderChange({ elements: { h1: { scale: next } } })
                                  }
                                  onValueCommit={handleSliderCommit}
                                />
                                <span className="tb-slider-val">
                                  {(state.elements.h1?.scale ?? 2.0).toFixed(2)}
                                </span>
                              </div>
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.h1Rule}</label>
                              <CompactSelect
                                aria-label={m.sidebar.h1Rule}
                                value={state.elements.h1?.rule ?? ""}
                                onValueChange={(val) =>
                                  applyPatch({
                                    elements: { h1: { rule: val || null } },
                                  })
                                }
                                options={[
                                  { value: "", label: m.sidebar.default },
                                  { value: "none", label: m.sidebar.ruleNone },
                                  { value: "below", label: m.sidebar.ruleBelow },
                                  { value: "double", label: m.sidebar.ruleDouble },
                                  { value: "left_bar", label: m.sidebar.ruleLeftBar },
                                ]}
                              />
                            </div>
                          </CollapsiblePanel>
                        </Collapsible>
                      </section>

                      <section className="tb-group">
                        <Collapsible
                          open={Boolean(openGroups["md-styles"])}
                          onOpenChange={(open) => toggleGroup("md-styles", open)}
                        >
                          <div className="tb-group-head">
                            <CollapsibleTrigger className="flex-1 min-w-0">
                              <span className="inline-flex items-center gap-1.5">
                                {openGroups["md-styles"] ? (
                                  <ChevronDown size={13} />
                                ) : (
                                  <ChevronRight size={13} />
                                )}
                                {groupLabel("md-styles", "Element Styles")}
                              </span>
                            </CollapsibleTrigger>
                            {renderGroupLock("md-styles")}
                          </div>
                          <CollapsiblePanel className="tb-group-body">
                            <div className="tb-control-row">
                              <label>{m.sidebar.blockquote}</label>
                              <CompactSelect
                                aria-label={m.sidebar.blockquote}
                                value={state.elements.blockquote.style ?? ""}
                                onValueChange={(val) =>
                                  applyPatch({
                                    elements: { blockquote: { style: val || null } },
                                  })
                                }
                                options={[
                                  { value: "", label: m.sidebar.default },
                                  { value: "bar", label: "Bar" },
                                  { value: "plain", label: "Plain" },
                                  { value: "tinted", label: "Tinted" },
                                ]}
                              />
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.codeBlock}</label>
                              <CompactSelect
                                aria-label={m.sidebar.codeBlock}
                                value={state.elements.code_block.style ?? ""}
                                onValueChange={(val) =>
                                  applyPatch({
                                    elements: { code_block: { style: val || null } },
                                  })
                                }
                                options={[
                                  { value: "", label: m.sidebar.default },
                                  { value: "flat", label: "Flat" },
                                  { value: "outline", label: "Outline" },
                                ]}
                              />
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.table}</label>
                              <CompactSelect
                                aria-label={m.sidebar.table}
                                value={state.elements.table.style ?? ""}
                                onValueChange={(val) =>
                                  applyPatch({
                                    elements: { table: { style: val || null } },
                                  })
                                }
                                options={[
                                  { value: "", label: m.sidebar.default },
                                  { value: "grid", label: "Grid" },
                                  { value: "horizontal", label: "Horizontal" },
                                  { value: "striped", label: "Striped" },
                                  { value: "grid_striped", label: "Grid Striped" },
                                ]}
                              />
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.listBullet}</label>
                              <CompactSelect
                                aria-label={m.sidebar.listBullet}
                                value={state.elements.list.bullet ?? ""}
                                onValueChange={(val) =>
                                  applyPatch({
                                    elements: { list: { bullet: val || null } },
                                  })
                                }
                                options={[
                                  { value: "", label: m.sidebar.default },
                                  { value: "disc", label: "Disc" },
                                  { value: "dash", label: "Dash" },
                                  { value: "square", label: "Square" },
                                  { value: "ring", label: "Ring" },
                                  { value: "diamond", label: "Diamond" },
                                  { value: "twin", label: "Twin" },
                                  { value: "none", label: "None" },
                                ]}
                              />
                            </div>
                            <div className="tb-control-row">
                              <label>{m.sidebar.linkUnderline}</label>
                              <CompactSelect
                                aria-label={m.sidebar.linkUnderline}
                                value={state.elements.link.underline ?? ""}
                                onValueChange={(val) =>
                                  applyPatch({
                                    elements: { link: { underline: val || null } },
                                  })
                                }
                                options={[
                                  { value: "", label: m.sidebar.default },
                                  { value: "always", label: "Always" },
                                  { value: "hover", label: "Hover" },
                                  { value: "none", label: "None" },
                                ]}
                              />
                            </div>
                          </CollapsiblePanel>
                        </Collapsible>
                      </section>
                    </>
                  )}
                </>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col gap-2 p-2.5 min-h-0">
            <Textarea
              className="flex-1 min-h-0"
              spellCheck={false}
              value={sourceDraft}
              onChange={(e) => setSourceDraft(e.target.value)}
            />
            {sourceError && <p className="tb-error-banner">{sourceError}</p>}
            <div className="flex items-center justify-between gap-2">
              <Button variant="outline" onClick={() => copyTokenValue(sourceDraft)}>
                {m.sidebar.copyToml}
              </Button>
              <Button
                variant="default"
                disabled={!state}
                onClick={() => handleApplySource(sourceDraft, "source")}
              >
                {m.sidebar.applyToml}
              </Button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border bg-card px-3 py-2 text-[11.5px] text-muted-foreground shrink-0">
          <a
            href={localizedPath(locale, "/")}
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground no-underline transition-colors hover:text-foreground"
          >
            <ArrowLeft size={13} />
            {m.sidebar.backToSite}
          </a>
          <span className="font-mono text-[10px] opacity-60">Plinth Theme Builder</span>
        </div>
      </aside>

      {/* Main Column */}
      <div className="tb-main">
        {/* Compact Single-Row Top Toolbar */}
        <header className="tb-toolbar">
          {/* Left: Preset selector, Dark/Light, Reset, Save */}
          <div className="tb-toolbar-group">
            <Popover open={presetMenuOpen} onOpenChange={setPresetMenuOpen}>
              <PopoverTrigger
                render={
                  <Button variant="outline">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
                      style={{
                        backgroundColor: state?.resolved.palette.accent ?? "#3975B1",
                      }}
                    />
                    <span className="max-w-[128px] truncate" title={activePresetLabel}>{activePresetLabel}</span>
                    <ChevronDown size={12} className="opacity-60 shrink-0" />
                  </Button>
                }
              />
              <PopoverContent align="start" className="w-[260px] max-h-[420px]">
                <div className="px-1 pb-1.5">
                  <Input
                    type="text"
                    className="h-7 text-xs"
                    placeholder={m.toolbar.searchThemes}
                    value={presetSearch}
                    onChange={(e) => setPresetSearch(e.target.value)}
                  />
                </div>
                <div className="px-2 pt-1 pb-1 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {m.toolbar.builtIn}
                </div>
                {filteredBuiltins.map((item) => {
                  const isLightActive = activePresetId === item.id && !state?.dark;
                  const isDarkActive = activePresetId === item.id && Boolean(state?.dark);
                  const isItemActive = isLightActive || isDarkActive;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[12.5px] text-foreground hover:bg-accent"
                    >
                      <span className="inline-flex min-w-0 items-center gap-1.5 truncate font-medium">
                        {isItemActive ? (
                          <Check size={12} className="shrink-0 text-brand" />
                        ) : (
                          <span className="h-3 w-3 shrink-0" />
                        )}
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        {item.has_light && (
                          <button
                            type="button"
                            className="tb-hex-chip"
                            data-linked={isLightActive}
                            onClick={() => loadPreset(item.id, item.name, false)}
                          >
                            {m.toolbar.lightShort}
                          </button>
                        )}
                        {item.has_dark && (
                          <button
                            type="button"
                            className="tb-hex-chip"
                            data-linked={isDarkActive}
                            onClick={() => loadPreset(item.id, item.name, true)}
                          >
                            {m.toolbar.darkShort}
                          </button>
                        )}
                      </span>
                    </div>
                  );
                })}
                {savedThemes.length > 0 && (
                  <>
                    <div className="mt-1 px-2 pt-1.5 pb-1 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {m.toolbar.myThemes}
                    </div>
                    {savedThemes.map((entry) => {
                      const isSavedActive = activePresetLabel === entry.name;
                      return (
                        <div
                          key={entry.id}
                          data-active={isSavedActive}
                          className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-accent data-[active=true]:bg-brand-soft"
                        >
                          <button
                            type="button"
                            className="flex min-w-0 flex-1 items-center gap-2 border-0 bg-transparent p-0 text-left text-[12.5px] text-foreground cursor-pointer"
                            onClick={() => loadSaved(entry)}
                          >
                            <span
                              className="h-3 w-3 rounded border border-black/15 shrink-0"
                              style={{ backgroundColor: entry.accent }}
                            />
                            <span className="truncate">{entry.name}</span>
                            {isSavedActive && (
                              <Check size={12} className="ml-auto shrink-0 text-brand" />
                            )}
                          </button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={m.toolbar.delete}
                            onClick={() => handleDeleteSaved(entry.id)}
                          >
                            <Trash2 size={12} />
                          </Button>
                        </div>
                      );
                    })}
                  </>
                )}
              </PopoverContent>
            </Popover>

            <IconTooltip label={m.toolbar.toggleDark}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={m.toolbar.toggleDark}
                disabled={!state?.is_adaptive || sourceChanged}
                onClick={handleToggleDark}
              >
                {state?.dark ? <Sun size={14} /> : <Moon size={14} />}
              </Button>
            </IconTooltip>

            <IconTooltip label={m.toolbar.resetChanges}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={m.toolbar.resetChanges}
                disabled={!hasChanges && !sourceChanged}
                onClick={handleReset}
              >
                <RotateCcw size={14} />
              </Button>
            </IconTooltip>

            <IconTooltip label={m.toolbar.saveLocal}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={m.toolbar.saveLocal}
                disabled={!state}
                onClick={() => { if (prepareTheme()) setModal("save"); }}
              >
                <Save size={14} />
              </Button>
            </IconTooltip>
          </div>

          {/* Center: Scene Switcher + OKLCH Shuffle */}
          <div className="tb-toolbar-group">
            <SegmentedControl
              value={scene}
              onValueChange={(next) => {
                if (next) handleSceneChange(next as PreviewScene);
              }}
            >
              <SegmentedControlIndicator />
              {SCENE_OPTIONS.map((opt) => (
                <SegmentedControlItem key={opt.id} value={opt.id}>
                  {m.scenes[opt.id] ?? opt.en}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>

            <div className="inline-flex items-center gap-1.5">
              <IconTooltip
                label={
                  shuffleMood === "auto"
                    ? m.toolbar.shuffleTitle
                    : formatMsg(m.toolbar.shuffleTitleMood, {
                        mood: m.moods[shuffleMood] ?? shuffleMood,
                      })
                }
              >
                <Button
                  variant="outline"
                  className="relative"
                  aria-label={m.toolbar.shuffleAria}
                  disabled={!state}
                  onClick={handleShuffle}
                >
                  <Shuffle size={12} />
                  <span className="tb-toolbar-label-hide-narrow">{m.toolbar.shuffle}</span>
                  {shuffleMood !== "auto" && (
                    <span
                      className="pointer-events-none absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-brand"
                      aria-hidden="true"
                    />
                  )}
                </Button>
              </IconTooltip>

              <Popover open={lockMenuOpen} onOpenChange={setLockMenuOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      variant="outline"
                      className={
                        totalLockedCount > 0
                          ? "h-7 w-[42px] shrink-0 justify-center gap-1 border-brand-border bg-brand-soft px-0 text-brand hover:bg-brand-soft hover:text-brand"
                          : "h-7 w-[42px] shrink-0 justify-center gap-1 px-0 text-muted-foreground hover:text-foreground"
                      }
                      aria-label={
                        totalLockedCount > 0
                          ? formatMsg(m.toolbar.lockMenuAriaCount, {
                              total: totalLockedCount,
                              layers: lockedCount,
                              pins: pinnedCount,
                            })
                          : m.toolbar.lockMenuAria
                      }
                    >
                      {totalLockedCount > 0 ? (
                        <>
                          <Lock size={12} className="shrink-0 text-brand" />
                          <span className="font-mono text-[10px] font-semibold tabular-nums text-brand">
                            {totalLockedCount}
                          </span>
                        </>
                      ) : (
                        <Unlock size={13} className="shrink-0" />
                      )}
                    </Button>
                  }
                />
                <PopoverContent align="end" className="w-[264px] p-2">
                  <div className="px-1 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {m.toolbar.styleMood}
                  </div>
                  <div
                    role="group"
                    aria-label={m.toolbar.styleMoodAria}
                    className="flex flex-wrap gap-1 px-1 pb-2"
                  >
                    {MOOD_OPTIONS.map((opt) => (
                      <Button
                        key={opt.id}
                        size="xs"
                        variant={shuffleMood === opt.id ? "default" : "outline"}
                        onClick={() => setShuffleMood(opt.id)}
                      >
                        {m.moods[opt.id] ?? opt.en}
                      </Button>
                    ))}
                  </div>
                  <Separator className="my-1" />
                  <div className="flex items-center justify-between px-1 pt-1 pb-1">
                    <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {m.toolbar.lockAndReroll}
                    </span>
                    {lockedCount > 0 && (
                      <button
                        type="button"
                        className="border-0 bg-transparent p-0 text-[10.5px] font-medium text-brand cursor-pointer hover:underline"
                        onClick={() => setLocks(DEFAULT_LOCKS)}
                      >
                        {m.toolbar.unlockAll}
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {LOCK_DIMENSIONS.map((dim) => {
                      const active = locks[dim.key];
                      const dimName = m.locks[dim.key] ?? dim.en;
                      return (
                        <div key={dim.key} className="flex items-center gap-1">
                          <button
                            type="button"
                            data-active={active}
                            className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md border-0 bg-transparent px-2 py-1 text-left text-[12px] text-foreground cursor-pointer hover:bg-accent data-[active=true]:bg-brand-soft data-[active=true]:font-medium data-[active=true]:text-brand"
                            onClick={() =>
                              setLocks((prev) => ({ ...prev, [dim.key]: !prev[dim.key] }))
                            }
                          >
                            <span className="truncate">{dimName}</span>
                            {active ? (
                              <Lock size={12} className="shrink-0" />
                            ) : (
                              <Unlock size={12} className="shrink-0 opacity-35" />
                            )}
                          </button>
                          <IconTooltip label={formatMsg(m.toolbar.rerollLayer, { name: dimName })}>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={!state}
                              aria-label={formatMsg(m.toolbar.rerollLayer, { name: dimName })}
                              onClick={() => handleRerollDimension(dim.key)}
                            >
                              <RefreshCw size={12} />
                            </Button>
                          </IconTooltip>
                        </div>
                      );
                    })}
                  </div>
                  {pinnedCount > 0 && (
                    <>
                      <Separator className="my-1.5" />
                      <div className="flex items-center justify-between px-1 pb-1">
                        <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                          {m.toolbar.pinnedItems}
                        </span>
                        <button
                          type="button"
                          className="border-0 bg-transparent p-0 text-[10.5px] font-medium text-brand cursor-pointer hover:underline"
                          onClick={clearAllPins}
                        >
                          {m.toolbar.clearPins}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1 px-1 pb-1">
                        {[...pinnedTokens].map((tokenId) => {
                          const found = findTokenById(tokenId);
                          const label = found ? tokenLabel(found.token) : tokenId;
                          return (
                            <button
                              key={`tok-${tokenId}`}
                              type="button"
                              className="inline-flex max-w-full items-center gap-1 rounded-[5px] border border-brand-border bg-brand-soft px-1.5 py-0.5 text-[10.5px] font-medium text-brand cursor-pointer hover:opacity-85"
                              onClick={() => togglePinToken(tokenId)}
                            >
                              <span className="truncate">{label}</span>
                              <X size={10} className="shrink-0" />
                            </button>
                          );
                        })}
                        {[...pinnedFonts].map((slot) => {
                          const meta = FONT_SLOTS.find((s) => s.key === slot);
                          const label = fontSlotLabel(slot, meta?.en ?? slot);
                          return (
                            <button
                              key={`font-${slot}`}
                              type="button"
                              className="inline-flex max-w-full items-center gap-1 rounded-[5px] border border-brand-border bg-brand-soft px-1.5 py-0.5 text-[10.5px] font-medium text-brand cursor-pointer hover:opacity-85"
                              onClick={() => togglePinFont(slot)}
                            >
                              <span className="truncate">{label}</span>
                              <X size={10} className="shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Right: Inspector, Audit, Undo/Redo, Share, Locale, Import, Export */}
          <div className="tb-toolbar-group">
            <IconTooltip label={m.toolbar.inspectorTitle}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={m.toolbar.inspectorAria}
                aria-pressed={inspectorActive}
                data-active={inspectorActive}
                disabled={!state}
                onClick={() => setInspectorActive((v) => !v)}
              >
                <Crosshair size={14} />
              </Button>
            </IconTooltip>

            <IconTooltip label={m.toolbar.contrastTitle}>
              <Button
                variant="outline"
                className="w-[78px] shrink-0 justify-center px-0"
                disabled={!state}
                onClick={() => setModal("contrast")}
              >
                <ShieldCheck
                  size={12}
                  className={
                    auditSummary.errors > 0
                      ? "text-red-600"
                      : auditSummary.lowContrast > 0
                        ? "text-amber-600"
                        : "text-emerald-600"
                  }
                />
                <span className="font-mono text-[10.5px] tabular-nums">
                  {auditSummary.errors > 0
                    ? `${auditSummary.errors} err`
                    : auditSummary.lowContrast > 0
                      ? `${auditSummary.lowContrast} low`
                      : `${auditSummary.total} ok`}
                </span>
              </Button>
            </IconTooltip>

            <IconTooltip label={m.toolbar.undo}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={m.toolbar.undoAria}
                disabled={sourceChanged || undoStack.length === 0}
                onClick={handleUndo}
              >
                <Undo2 size={14} />
              </Button>
            </IconTooltip>

            <IconTooltip label={m.toolbar.redo}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={m.toolbar.redoAria}
                disabled={sourceChanged || redoStack.length === 0}
                onClick={handleRedo}
              >
                <Redo2 size={14} />
              </Button>
            </IconTooltip>

            <IconTooltip label={m.toolbar.share}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={m.toolbar.shareAria}
                disabled={!state}
                onClick={() => void handleShare()}
              >
                <Share2 size={14} />
              </Button>
            </IconTooltip>

            <Popover open={localeMenuOpen} onOpenChange={setLocaleMenuOpen}>
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    className="h-7 w-[64px] shrink-0 justify-center gap-1 px-0 text-[11px] font-medium"
                    aria-label={m.toolbar.language}
                  >
                    <Globe size={12} className="shrink-0 opacity-70" />
                    <span className="truncate">{m.localeCode}</span>
                  </Button>
                }
              />
              <PopoverContent align="end" className="w-[216px] max-h-[380px] overflow-y-auto p-1.5">
                <div className="px-2 pt-1 pb-1 text-[10.5px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {m.toolbar.languageHeading}
                </div>
                <div className="flex flex-col gap-0.5">
                  {BUILDER_LOCALES.map((id) => {
                    const active = locale === id;
                    const hasSpecimen = SPECIMEN_LOCALES.has(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        data-active={active}
                        className="flex w-full items-center justify-between gap-2 rounded-md border-0 bg-transparent px-2 py-1.5 text-left text-[12px] text-foreground cursor-pointer hover:bg-accent data-[active=true]:bg-brand-soft data-[active=true]:font-medium data-[active=true]:text-brand"
                        onClick={() => handleSelectLocale(id)}
                      >
                        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
                          {active ? (
                            <Check size={12} className="shrink-0 text-brand" />
                          ) : (
                            <span className="h-3 w-3 shrink-0" />
                          )}
                          <span className="truncate">{languages[id].name}</span>
                        </span>
                        {SPECIMEN_LOCALES.size < BUILDER_LOCALES.length && hasSpecimen && (
                          <span className="shrink-0 rounded-[4px] border border-border bg-card px-1 py-0 text-[9.5px] font-medium text-muted-foreground">
                            {m.toolbar.specimenTag}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>

            <IconTooltip label={m.toolbar.import}>
              <Button
                variant="ghost"
                size="icon"
                aria-label={m.toolbar.import}
                onClick={() => setModal("import")}
              >
                <Upload size={14} />
              </Button>
            </IconTooltip>

            <IconTooltip label={m.toolbar.exportTitle}>
              <Button
                variant="default"
                aria-label={m.toolbar.exportAria}
                disabled={!state}
                onClick={() => {
                  if (prepareTheme()) setModal("export");
                }}
              >
                <Download size={12} />
                <span className="tb-toolbar-label-hide-narrow">{m.toolbar.export}</span>
              </Button>
            </IconTooltip>
          </div>
        </header>

        {/* Active Inspector Mode Banner */}
        {inspectorActive && (
          <div
            className="absolute top-[56px] left-1/2 z-[35] flex -translate-x-1/2 items-center gap-2 rounded-full border border-brand-border bg-brand-soft/95 px-3 py-1 text-[11.5px] font-medium text-brand shadow-sm backdrop-blur-sm whitespace-nowrap"
            role="status"
          >
            <Crosshair size={12} className="shrink-0" />
            <span>{m.toolbar.inspectBanner}</span>
            <Button
              variant="outline"
              size="xs"
              className="h-5 border-brand-border bg-white/90 px-2 text-[10.5px] text-brand hover:bg-white"
              onClick={() => setInspectorActive(false)}
            >
              {m.toolbar.inspectExit}
            </Button>
          </div>
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="tb-toast"
            style={inspectorActive ? { top: 94 } : undefined}
          >
            {toast}
          </div>
        )}

        {/* Live PlinthWasm Canvas Stage */}
        <WasmPreviewCanvas
          locale={locale}
          initialDark={false}
          frameBg={state?.resolved.palette.frame_bg}
          repaintSignal={repaintSignal}
          darkBackdrop={Boolean(state?.dark)}
          state={state}
          inspectorActive={inspectorActive}
          pinnedTokens={pinnedTokens}
          onTogglePinToken={togglePinToken}
          onInspectPickToken={handleInspectPickToken}
          onReady={handleWasmReady}
        />
      </div>

      {/* Color Picker Popover */}
      {picker && state && (
        <ColorPickerPopover
          label={tokenLabel(picker.token)}
          tomlKey={picker.token.tomlKey}
          rawValue={picker.token.getRaw(state)}
          resolvedHex={picker.token.getResolved(state)}
          canLinkVar={picker.token.canLinkVar}
          nullable={Boolean(picker.token.nullable)}
          state={state}
          locale={locale}
          anchorRect={picker.anchorRect}
          onChange={(value) => applyPatch(picker.token.buildPatch(value, state))}
          onClose={() => setPicker(null)}
        />
      )}

      {/* Modals */}
      {(modal === "import" || modal === "failedImport") && (
        <ImportModal
          initialError={modal === "failedImport" ? m.modals.desktopFailed : null}
          locale={locale}
          onImport={(toml) => {
            const result = handleApplySource(toml, "import");
            return typeof result === "string" ? result : null;
          }}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "export" && state && (
        <ExportModal
          state={state}
          locale={locale}
          onShare={() => void handleShare()}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "save" && state && (
        <SaveModal
          state={state}
          locale={locale}
          onSave={handleSaveTheme}
          onClose={() => setModal(null)}
        />
      )}
      {modal === "contrast" && state && (
        <ContrastModal state={state} locale={locale} onClose={() => setModal(null)} />
      )}
      {modal === "fonts" && state && (
        <FontLibraryModal
          locale={locale}
          initialSlot={fontModalSlot}
          state={state}
          wasmMod={wasmModRef.current}
          wasmInstance={wasmRef.current}
          localFonts={localFonts}
          onApplyFont={(slot, family) => applyPatch({ typography: { [slot]: [family] } })}
          onClearSlot={(slot) => applyPatch({ typography: { [slot]: null } })}
          onUploadLocal={(file, slot) => void handleUploadLocalFont(file, slot)}
          onFontStateChanged={(msg) => {
            setFontVersion((v) => v + 1);
            setRepaintSignal((n) => n + 1);
            if (msg) flash(msg);
          }}
          onClose={() => setModal(null)}
        />
      )}

      </div>
    </SkulletProvider>
  );
}
