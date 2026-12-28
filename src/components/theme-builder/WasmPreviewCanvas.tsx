import { useCallback, useEffect, useRef, useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { Skeleton, SkeletonBox, SkulletProvider } from "skullet/react";
import { editorKey } from "@/lib/editor-key";
import { setBundledScFallbackFont } from "./fonts";
import { formatMsg, getBuilderMessages } from "./i18n";
import { getSpecimenWasmLocale } from "./samples";
import type { BuilderLocale, BuilderState, BuiltinThemeMeta, InspectResult } from "./types";

// Types match the generated wasm-bindgen bundle in /public/wasm/theme-builder/.
export interface ThemeBuilderWasmInstance {
  free(): void;
  resize(width: number, height: number, scale: number): void;
  render_if_dirty(): boolean;
  rgba_ptr(): number;
  rgba_len(): number;
  pixel_width(): number;
  pixel_height(): number;
  pointer_move(x: number, y: number): void;
  pointer_leave(): void;
  pointer_down(button: number, x: number, y: number): void;
  pointer_up(button: number, x: number, y: number): void;
  wheel(dx: number, dy: number): boolean;
  key_down(
    key: string,
    code: string,
    text: string,
    shift: boolean,
    ctrl: boolean,
    alt: boolean,
    meta: boolean,
    repeat: boolean,
  ): void;
  ime_commit(text: string): void;
  ime_preedit(text: string): void;
  paste_text(text: string): void;
  tick(): number;
  needs_redraw(): boolean;
  set_dark(dark: boolean): void;
  take_clipboard(): string | undefined;
  take_open_url(): string | undefined;
  cursor_css(): string;
  load_builtin_theme(id: string, dark: boolean): string;
  apply_theme_toml(toml: string, dark: boolean): string;
  apply_theme_patch(base_toml: string, dark: boolean, patch_json: string): string;
  shuffle_theme(base_toml: string, dark: boolean, seed: bigint, locks_json: string): string;
  open_preview_scene(scene: string, locale: string): void;
  switch_workspace_locale(locale: string, scene: string): void;
  load_custom_workspace(
    locale: string,
    root: string,
    files_json: string,
    initial_path: string,
    initial_mode: string,
  ): void;
  open_workspace_file(path: string, mode: string): void;
  reload_fonts(): void;
  inspect_tokens_at(x: number, y: number): string;
}

export interface ThemeBuilderWasmModule {
  default(opts?: { module_or_path?: Promise<Response> | string | URL }): Promise<{
    memory: WebAssembly.Memory;
  }>;
  register_font(role: string, bytes: Uint8Array): void;
  register_font_family(
    family: string,
    bytes: Uint8Array,
    monospace: boolean,
    serif: boolean,
    cjk: boolean,
  ): void;
  builtin_themes_json(): string;
  PlinthWasm: new (
    width: number,
    height: number,
    scale: number,
    dark: boolean,
    locale: string,
  ) => ThemeBuilderWasmInstance;
}

interface LoadedBundle {
  mod: ThemeBuilderWasmModule;
  memory: WebAssembly.Memory;
  builtins: BuiltinThemeMeta[];
}

const FONT_ASSETS: Array<[role: string, url: string]> = [
  ["ui", "/wasm/fonts/Inter-Regular.ttf"],
  ["ui-bold", "/wasm/fonts/Inter-Bold.ttf"],
  ["ui-italic", "/wasm/fonts/Inter-Italic.ttf"],
  ["mono", "/wasm/fonts/JetBrainsMono-Regular.ttf"],
  ["mono-bold", "/wasm/fonts/JetBrainsMono-Bold.ttf"],
  ["mono-italic", "/wasm/fonts/JetBrainsMono-Italic.ttf"],
  ["cjk", "/wasm/fonts/NotoSansSC-Subset.ttf"],
  ["math", "/wasm/fonts/NotoSansMath-Regular.ttf"],
];

let bundlePromise: Promise<LoadedBundle> | null = null;

async function loadThemeBuilderWasm(): Promise<LoadedBundle> {
  if (bundlePromise) return bundlePromise;
  bundlePromise = (async () => {
    const modulePath = new URL("/wasm/theme-builder/plinth_web.js", window.location.origin).href;
    const wasmResponsePromise = fetch("/wasm/theme-builder/plinth_web_bg.wasm");
    const modPromise = import(/* @vite-ignore */ modulePath).then(
      async (mod: ThemeBuilderWasmModule) => {
        const exports = await mod.default({ module_or_path: wasmResponsePromise });
        return { mod, memory: exports.memory };
      },
    );
    const [{ mod, memory }, fontBuffers] = await Promise.all([
      modPromise,
      Promise.all(
        FONT_ASSETS.map(async ([role, url]) => {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`Failed to load font ${url} (${res.status})`);
          return [role, new Uint8Array(await res.arrayBuffer())] as const;
        }),
      ),
    ]);
    for (const [role, bytes] of fontBuffers) {
      if (role === "cjk") setBundledScFallbackFont(bytes);
      mod.register_font(role, bytes);
    }
    const builtins: BuiltinThemeMeta[] = JSON.parse(mod.builtin_themes_json());
    return { mod, memory, builtins };
  })().catch((err) => {
    bundlePromise = null;
    throw err;
  });
  return bundlePromise;
}

export interface WasmPreviewCanvasProps {
  locale: BuilderLocale;
  initialDark: boolean;
  frameBg?: string;
  repaintSignal: number;
  darkBackdrop: boolean;
  state: BuilderState | null;
  inspectorActive: boolean;
  pinnedTokens?: ReadonlySet<string>;
  onTogglePinToken?: (tokenId: string) => void;
  onInspectPickToken: (tokenId: string) => void;
  onReady: (
    instance: ThemeBuilderWasmInstance,
    mod: ThemeBuilderWasmModule,
    builtins: BuiltinThemeMeta[],
  ) => void;
}

const MAX_DPR = 2;

function resolveTokenSwatch(tokenId: string, state: BuilderState): { color: string; value: string } {
  if (tokenId.startsWith("palette.git.")) {
    const idx = Number(tokenId.split(".").pop());
    const keys = ["git_modified", "git_added", "git_deleted", "git_conflict"];
    const color = state.resolved.palette[keys[idx]] ?? "#888888";
    return { color, value: state.palette.git?.[idx] ?? color };
  }
  if (tokenId.startsWith("palette.gutter.")) {
    const idx = Number(tokenId.split(".").pop());
    const key = idx === 0 ? "gutter_text" : "gutter_text_current";
    const color = state.resolved.palette[key] ?? "#888888";
    return { color, value: state.palette.gutter?.[idx] ?? color };
  }
  if (tokenId.startsWith("palette.")) {
    const key = tokenId.slice("palette.".length);
    const raw = (state.palette as unknown as Record<string, string | null>)[key];
    const resolvedKey = key === "frame" ? "frame_bg" : key === "card" ? "editor_bg" : key === "popup" ? "popup_bg" : key;
    const color = state.resolved.palette[resolvedKey] ?? "#888888";
    return { color, value: raw ?? color };
  }
  if (tokenId.startsWith("chrome.")) {
    const key = tokenId.slice("chrome.".length);
    const raw = state.chrome[key];
    const color = state.resolved.palette[key] ?? "#888888";
    return { color, value: raw ?? color };
  }
  if (tokenId.startsWith("syntax.")) {
    const key = tokenId.slice("syntax.".length);
    const raw = state.syntax[key];
    const color = state.resolved.syntax[key] ?? "#888888";
    return { color, value: raw ?? color };
  }
  if (tokenId.startsWith("alerts.")) {
    const key = tokenId.slice("alerts.".length);
    const raw = state.alerts[key];
    const color = state.resolved.alerts[key] ?? "#888888";
    return { color, value: raw ?? color };
  }
  if (tokenId.startsWith("elements.")) {
    const key = tokenId.slice("elements.".length).replaceAll(".", "_");
    const color = state.resolved.elements[key] ?? "#888888";
    return { color, value: color };
  }
  return { color: "#888888", value: tokenId };
}

export function WasmPreviewCanvas({
  locale,
  initialDark,
  frameBg,
  repaintSignal,
  darkBackdrop,
  state,
  inspectorActive,
  pinnedTokens,
  onTogglePinToken,
  onInspectPickToken,
  onReady,
}: WasmPreviewCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const appRef = useRef<ThemeBuilderWasmInstance | null>(null);
  const memoryRef = useRef<WebAssembly.Memory | null>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<number>(0);
  const composingRef = useRef(false);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 960, h: 660, dpr: 1 });
  const inspectRafRef = useRef<number>(0);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [windowSize, setWindowSize] = useState<{ w: number; h: number }>({ w: 960, h: 660 });
  const [inspected, setInspected] = useState<InspectResult | null>(null);
  const [inspectPinned, setInspectPinned] = useState(false);
  const m = getBuilderMessages(locale);
  const zhChrome = locale === "zh-CN" || locale === "zh-TW";

  useEffect(() => {
    if (!inspectorActive) {
      setInspected(null);
      setInspectPinned(false);
    }
  }, [inspectorActive]);

  const flushSideEffects = useCallback((app: ThemeBuilderWasmInstance) => {
    const copied = app.take_clipboard();
    if (copied && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(copied).catch(() => {});
    }
    const openUrl = app.take_open_url();
    if (openUrl) {
      window.open(openUrl, "_blank", "noopener,noreferrer");
    }
    if (canvasRef.current && !inspectorActive) {
      canvasRef.current.style.cursor = app.cursor_css();
    } else if (canvasRef.current && inspectorActive) {
      canvasRef.current.style.cursor = "crosshair";
    }
  }, [inspectorActive]);

  const paintFrame = useCallback(
    (app: ThemeBuilderWasmInstance, force = false) => {
      const canvas = canvasRef.current;
      const memory = memoryRef.current;
      if (!canvas || !memory) return;
      const changed = app.render_if_dirty();
      if (!changed && !force) {
        flushSideEffects(app);
        return;
      }
      const pw = app.pixel_width();
      const ph = app.pixel_height();
      const ptr = app.rgba_ptr();
      const len = app.rgba_len();
      if (pw > 0 && ph > 0 && ptr !== 0 && len === pw * ph * 4) {
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
          ctxRef.current = canvas.getContext("2d", { alpha: false });
        }
        const ctx = ctxRef.current ?? (ctxRef.current = canvas.getContext("2d", { alpha: false }));
        if (ctx) {
          const view = new Uint8ClampedArray(memory.buffer as ArrayBuffer, ptr, len);
          ctx.putImageData(new ImageData(view, pw, ph), 0, 0);
        }
      }
      flushSideEffects(app);
    },
    [flushSideEffects],
  );

  const stepAndSchedule = useCallback(() => {
    rafRef.current = 0;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
    const app = appRef.current;
    if (!app) return;
    const wakeMs = app.tick();
    paintFrame(app);
    const nextWake = app.needs_redraw() ? 0 : wakeMs;
    if (nextWake === 0) {
      rafRef.current = requestAnimationFrame(stepAndSchedule);
    } else if (nextWake > 0) {
      timerRef.current = window.setTimeout(
        () => {
          timerRef.current = 0;
          if (!rafRef.current) {
            rafRef.current = requestAnimationFrame(stepAndSchedule);
          }
        },
        Math.min(nextWake, 1000),
      );
    }
  }, [paintFrame]);

  const scheduleAfterInput = useCallback(() => {
    const app = appRef.current;
    if (!app) return;
    flushSideEffects(app);
    if (!rafRef.current) {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = 0;
      }
      rafRef.current = requestAnimationFrame(stepAndSchedule);
    }
  }, [flushSideEffects, stepAndSchedule]);

  const measureStage = useCallback(() => {
    const stage = stageRef.current;
    const rect = stage?.getBoundingClientRect();
    const availW = rect ? rect.width - 44 : 960;
    const availH = rect ? rect.height - 44 : 660;
    const w = Math.max(480, Math.min(1280, Math.floor(availW)));
    const h = Math.max(360, Math.min(900, Math.floor(availH)));
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), MAX_DPR);
    return { w, h, dpr };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let instance: ThemeBuilderWasmInstance | null = null;
    const initialSize = measureStage();
    sizeRef.current = initialSize;
    setWindowSize({ w: initialSize.w, h: initialSize.h });

    loadThemeBuilderWasm()
      .then(({ mod, memory, builtins }) => {
        if (cancelled) return;
        memoryRef.current = memory;
        instance = new mod.PlinthWasm(
          initialSize.w,
          initialSize.h,
          initialSize.dpr,
          initialDark,
          getSpecimenWasmLocale(locale),
        );
        appRef.current = instance;
        onReadyRef.current(instance, mod, builtins);
        paintFrame(instance, true);
        setStatus("ready");
        rafRef.current = requestAnimationFrame(stepAndSchedule);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMsg(err instanceof Error ? err.message : String(err));
        setStatus("error");
      });

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (inspectRafRef.current) cancelAnimationFrame(inspectRafRef.current);
      if (instance) {
        instance.free();
        appRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let resizeTimer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const next = measureStage();
        const prev = sizeRef.current;
        if (
          Math.abs(next.w - prev.w) < 2 &&
          Math.abs(next.h - prev.h) < 2 &&
          next.dpr === prev.dpr
        ) {
          return;
        }
        sizeRef.current = next;
        setWindowSize({ w: next.w, h: next.h });
        const app = appRef.current;
        if (app) {
          app.resize(next.w, next.h, next.dpr);
          paintFrame(app, true);
          scheduleAfterInput();
        }
      }, 60);
    });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      window.clearTimeout(resizeTimer);
    };
  }, [measureStage, paintFrame, scheduleAfterInput]);

  useEffect(() => {
    const app = appRef.current;
    if (!app) return;
    paintFrame(app, true);
    scheduleAfterInput();
  }, [repaintSignal, paintFrame, scheduleAfterInput]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      const app = appRef.current;
      if (!app) return;
      e.preventDefault();
      if (inspectorActive) {
        setInspectPinned(false);
        setInspected(null);
      }
      const dpr = sizeRef.current.dpr;
      const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? windowSize.h : 1;
      app.wheel(-e.deltaX * scale * dpr, -e.deltaY * scale * dpr);
      scheduleAfterInput();
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [inspectorActive, scheduleAfterInput, windowSize.h]);

  const toLogical = (e: React.MouseEvent<HTMLCanvasElement>): [number, number] => {
    const canvas = canvasRef.current;
    if (!canvas) return [0, 0];
    const rect = canvas.getBoundingClientRect();
    return [
      ((e.clientX - rect.left) / rect.width) * sizeRef.current.w,
      ((e.clientY - rect.top) / rect.height) * sizeRef.current.h,
    ];
  };

  const inspectPopoverPos = (() => {
    if (!inspected) return { left: 12, top: 12 };
    const [rx, ry, rw, rh] = inspected.rect;
    const popW = 248;
    const popH = Math.min(320, 56 + inspected.tokens.length * 30);
    const left =
      rx + rw + 12 + popW <= windowSize.w
        ? rx + rw + 10
        : Math.max(8, Math.min(windowSize.w - popW - 8, rx + 8));
    const top = Math.max(
      8,
      Math.min(windowSize.h - popH - 8, ry + (rh > 120 ? 12 : rh + 6)),
    );
    return { left, top };
  })();

  return (
    <div ref={stageRef} className="tb-canvas-stage" data-dark={darkBackdrop}>
      {status === "error" ? (
        <div className="tb-stage-status">
          <p className="font-medium text-red-600">{m.canvas.bootFailed}</p>
          <p className="mt-1 text-xs opacity-70">{errorMsg}</p>
        </div>
      ) : (
        <div
          ref={windowRef}
          className="tb-preview-window"
          style={{
            width: windowSize.w,
            height: windowSize.h,
            backgroundColor: frameBg ?? (darkBackdrop ? "#16181D" : "#FAFAFA"),
          }}
        >
          <canvas
            ref={canvasRef}
            width={Math.round(windowSize.w * sizeRef.current.dpr)}
            height={Math.round(windowSize.h * sizeRef.current.dpr)}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              outline: "none",
              cursor: inspectorActive ? "crosshair" : "default",
            }}
            tabIndex={0}
            onMouseMove={(e) => {
              const app = appRef.current;
              if (!app) return;
              const [x, y] = toLogical(e);
              if (inspectorActive) {
                if (inspectPinned) return;
                if (inspectRafRef.current) return;
                inspectRafRef.current = requestAnimationFrame(() => {
                  inspectRafRef.current = 0;
                  try {
                    const hit: InspectResult = JSON.parse(app.inspect_tokens_at(x, y));
                    setInspected(hit);
                  } catch {
                    setInspected(null);
                  }
                });
                return;
              }
              app.pointer_move(x, y);
              scheduleAfterInput();
            }}
            onMouseLeave={() => {
              const app = appRef.current;
              if (!app) return;
              if (inspectorActive && !inspectPinned) {
                setInspected(null);
                return;
              }
              app.pointer_leave();
              scheduleAfterInput();
            }}
            onMouseDown={(e) => {
              const app = appRef.current;
              if (!app) return;
              const [x, y] = toLogical(e);
              if (inspectorActive) {
                e.preventDefault();
                try {
                  const hit: InspectResult = JSON.parse(app.inspect_tokens_at(x, y));
                  setInspected(hit);
                  setInspectPinned(true);
                } catch {
                  setInspected(null);
                }
                return;
              }
              inputRef.current?.focus({ preventScroll: true });
              app.pointer_down(e.button, x, y);
              scheduleAfterInput();
            }}
            onMouseUp={(e) => {
              if (inspectorActive) return;
              const app = appRef.current;
              if (!app) return;
              const [x, y] = toLogical(e);
              app.pointer_up(e.button, x, y);
              scheduleAfterInput();
            }}
            onContextMenu={(e) => e.preventDefault()}
          />

          {/* Inspector dashed highlight box + floating THEME TOKENS card */}
          {inspectorActive && inspected && state && (
            <>
              <div
                className="tb-inspect-box"
                style={{
                  left: inspected.rect[0],
                  top: inspected.rect[1],
                  width: inspected.rect[2],
                  height: inspected.rect[3],
                }}
              />
              <div
                className="tb-inspect-card"
                style={{ left: inspectPopoverPos.left, top: inspectPopoverPos.top }}
                onMouseDown={(e) => e.stopPropagation()}
              >
                <div className="tb-inspect-card-head">
                  <div>
                    <div className="tb-inspect-eyebrow">
                      {m.canvas.tokensEyebrow}
                      {inspectPinned && (
                        <span className="ml-1.5 text-blue-600">{m.canvas.pinned}</span>
                      )}
                    </div>
                    <div className="tb-inspect-title">
                      {zhChrome ? inspected.name_zh : inspected.name_en}
                    </div>
                  </div>
                  {inspectPinned && (
                    <button
                      type="button"
                      className="tb-inspect-unpin"
                      onClick={() => setInspectPinned(false)}
                    >
                      {m.canvas.unpin}
                    </button>
                  )}
                </div>
                <div className="tb-inspect-list">
                  {inspected.tokens.map((tokenId) => {
                    const info = resolveTokenSwatch(tokenId, state);
                    const pinned = Boolean(pinnedTokens?.has(tokenId));
                    return (
                      <div key={tokenId} className="tb-inspect-item">
                        <button
                          type="button"
                          className="tb-inspect-row"
                          onClick={() => {
                            onInspectPickToken(tokenId);
                          }}
                        >
                          <span
                            className="tb-inspect-dot"
                            style={{ backgroundColor: info.color }}
                          />
                          <span className="tb-inspect-key truncate">{tokenId}</span>
                          <span className="tb-inspect-val">{info.value}</span>
                        </button>
                        {onTogglePinToken && (
                          <button
                            type="button"
                            className="tb-pin-btn"
                            data-pinned={pinned}
                            aria-pressed={pinned}
                            aria-label={formatMsg(
                              pinned ? m.canvas.unpinToken : m.canvas.pinToken,
                              { token: tokenId },
                            )}
                            onClick={() => onTogglePinToken(tokenId)}
                          >
                            {pinned ? <Lock size={11} /> : <Unlock size={11} />}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <textarea
            ref={inputRef}
            aria-hidden="true"
            tabIndex={-1}
            className="tb-hidden-ime"
            onCompositionStart={() => {
              composingRef.current = true;
            }}
            onCompositionUpdate={(e) => {
              const app = appRef.current;
              if (!app) return;
              app.ime_preedit(e.data);
              scheduleAfterInput();
            }}
            onCompositionEnd={(e) => {
              composingRef.current = false;
              const app = appRef.current;
              if (!app) return;
              app.ime_preedit("");
              if (e.data) app.ime_commit(e.data);
              e.currentTarget.value = "";
              scheduleAfterInput();
            }}
            onInput={(e) => {
              if (composingRef.current) return;
              const app = appRef.current;
              if (!app) return;
              const val = e.currentTarget.value;
              if (val) {
                app.ime_commit(val);
                e.currentTarget.value = "";
                scheduleAfterInput();
              }
            }}
            onPaste={(e) => {
              const app = appRef.current;
              if (!app) return;
              const text = e.clipboardData?.getData("text/plain");
              if (text) {
                e.preventDefault();
                app.paste_text(text);
                scheduleAfterInput();
              }
            }}
            onKeyDown={(e) => {
              const app = appRef.current;
              if (!app || composingRef.current || e.nativeEvent.isComposing) return;
              const allowBrowserShortcut =
                (e.metaKey || e.ctrlKey) && ["r", "l", "t", "w"].includes(e.key.toLowerCase());
              if (!allowBrowserShortcut) {
                e.preventDefault();
              }
              const printable =
                e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey ? e.key : "";
              const input = editorKey(e.key, e.code, e.ctrlKey, e.metaKey);
              app.key_down(
                input.key,
                input.code,
                printable,
                e.shiftKey,
                input.ctrl,
                e.altKey,
                false,
                e.repeat,
              );
              scheduleAfterInput();
            }}
          />
          {status === "loading" && (
            <div className="tb-canvas-skeleton">
              <SkulletProvider
                mode={darkBackdrop ? "dark" : "light"}
                theme={{
                  animation: "shimmer",
                  speed: "fast",
                  radius: "5px",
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
                <Skeleton
                  loading
                  className="tb-canvas-skeleton-root"
                  label={m.canvas.bootingAria}
                  skeleton={
                    <div className="tb-canvas-skeleton-body">
                      {/* Left full-height Plinth sidebar rail */}
                      <div className="tb-canvas-skeleton-rail">
                        <div className="flex items-center gap-2 pb-3 pt-1 px-0.5">
                          <div className="flex items-center gap-1.5">
                            <SkeletonBox width={11} height={11} radius="999px" />
                            <SkeletonBox width={11} height={11} radius="999px" />
                            <SkeletonBox width={11} height={11} radius="999px" />
                          </div>
                          <SkeletonBox width={14} height={14} radius={4} className="ml-2" />
                        </div>

                        <div className="flex items-center justify-between gap-2 px-1 pb-1">
                          <SkeletonBox width={118} height={14} radius={4} />
                          <div className="flex items-center gap-1.5">
                            <SkeletonBox width={16} height={16} radius="999px" />
                            <SkeletonBox width={16} height={16} radius="999px" />
                          </div>
                        </div>

                        <div className="px-1 pt-1">
                          <SkeletonBox width={56} height={10} radius={3} />
                        </div>

                        <div className="flex flex-col gap-2.5 px-1 pt-0.5">
                          <SkeletonBox width="62%" height={12} radius={4} />
                          <SkeletonBox width="70%" height={12} radius={4} />
                          <SkeletonBox width="66%" height={12} radius={4} />
                        </div>

                        <div className="tb-canvas-skeleton-tree-active">
                          <SkeletonBox width="74%" height={12} radius={4} />
                        </div>

                        <div className="px-2">
                          <SkeletonBox width="68%" height={12} radius={4} />
                        </div>

                        <div className="mt-auto flex items-center gap-2 px-1 pt-2">
                          <SkeletonBox width={14} height={14} radius={4} />
                          <SkeletonBox width={58} height={11} radius={4} />
                        </div>
                      </div>

                      {/* Right full-height Plinth editor card */}
                      <div className="tb-canvas-skeleton-doc">
                        <div className="tb-canvas-skeleton-card-tabs">
                          <SkeletonBox width={14} height={14} radius={4} />
                          <SkeletonBox width={14} height={14} radius={4} />
                          <SkeletonBox width={112} height={12} radius={4} />
                          <SkeletonBox width={14} height={14} radius={4} />
                        </div>

                        <div className="tb-canvas-skeleton-doc-inner">
                          <div className="tb-canvas-skeleton-props">
                            <SkeletonBox width={68} height={16} radius={999} />
                            <SkeletonBox width={82} height={16} radius={999} />
                            <SkeletonBox width={56} height={16} radius={999} />
                          </div>

                          <div className="pt-2">
                            <SkeletonBox width="44%" height={26} radius={6} />
                          </div>

                          <div className="flex flex-col gap-2.5">
                            <SkeletonBox width="96%" height={12} radius={4} />
                            <SkeletonBox width="92%" height={12} radius={4} />
                            <SkeletonBox width="68%" height={12} radius={4} />
                          </div>

                          <div className="tb-canvas-skeleton-quote">
                            <SkeletonBox width="84%" height={12} radius={4} />
                            <SkeletonBox width="66%" height={12} radius={4} />
                          </div>

                          <div className="tb-canvas-skeleton-callout">
                            <SkeletonBox width="26%" height={11} radius={4} />
                            <SkeletonBox width="88%" height={11} radius={4} />
                            <SkeletonBox width="72%" height={11} radius={4} />
                          </div>

                          <div className="tb-canvas-skeleton-code">
                            <SkeletonBox width="46%" height={10} radius={4} />
                            <SkeletonBox width="74%" height={10} radius={4} />
                            <SkeletonBox width="60%" height={10} radius={4} />
                            <SkeletonBox width="38%" height={10} radius={4} />
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                >
                  {null}
                </Skeleton>
              </SkulletProvider>
              <div className="tb-canvas-skeleton-badge" role="status" aria-live="polite">
                <span className="h-2 w-2 rounded-full bg-brand animate-pulse" />
                <span>{m.canvas.booting}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
