"use client";

import { useMessages } from "./Messages";
import { sourceLocale } from "@/lib/languages";
import { useCallback, useEffect, useRef, useState } from "react";
import { editorKey } from "@/lib/editor-key";
import { openJournal } from "@/lib/journal";
import type { Workspace } from "@/lib/features";
import type { SiteLocale } from "@/lib/content";
import { useSiteDark } from "@/lib/use-site-dark";

// Use the generated bindings so a release cannot silently drop the example argument.
type PlinthWasmModule = typeof import("../../public/wasm/plinth_web.js");
type PlinthWasmInstance = InstanceType<PlinthWasmModule["PlinthWasm"]>;

interface LoadedPlinthWasm {
  mod: PlinthWasmModule;
  memory: WebAssembly.Memory;
}

const WINDOW_W = 1120;
const WINDOW_H = 840;
const MAX_DPR = 2;

interface FrameGeometry {
  cssScale: number;
  dpr: number;
  wasmScale: number;
  width: number;
  height: number;
  exact1to1: boolean;
}

function computeFrameGeometry(containerWidth: number): FrameGeometry {
  const rawDpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const dpr = Math.min(Math.max(rawDpr, 1), MAX_DPR);
  const cssScale = containerWidth > 0 ? Math.min(1, containerWidth / WINDOW_W) : 1;
  const desiredScale = cssScale * dpr;

  if (desiredScale >= 1 && desiredScale <= MAX_DPR) {
    const targetPw = Math.max(
      1,
      Math.min(Math.round(WINDOW_W * MAX_DPR), Math.floor(WINDOW_W * desiredScale)),
    );
    const wasmScale = targetPw / WINDOW_W;
    return {
      cssScale,
      dpr,
      wasmScale,
      width: targetPw / dpr,
      height: Math.max(1, Math.floor(WINDOW_H * wasmScale)) / dpr,
      exact1to1: true,
    };
  }

  const wasmScale = Math.max(1, Math.min(MAX_DPR, desiredScale));
  return {
    cssScale,
    dpr,
    wasmScale,
    width: Math.round(WINDOW_W * cssScale),
    height: Math.round(WINDOW_H * cssScale),
    exact1to1: false,
  };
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

let wasmBootPromise: Promise<LoadedPlinthWasm> | null = null;

async function loadPlinthWasm(): Promise<LoadedPlinthWasm> {
  if (wasmBootPromise) return wasmBootPromise;
  wasmBootPromise = (async () => {
    // An absolute URL keeps Vite dev from adding ?import to the public wasm-bindgen file.
    const modulePath = new URL("/wasm/plinth_web.js", window.location.origin).href;
    const wasmResponsePromise = fetch("/wasm/plinth_web_bg.wasm");
    const modPromise = import(/* @vite-ignore */ modulePath).then(async (mod: PlinthWasmModule) => {
      const exports = await mod.default({ module_or_path: wasmResponsePromise });
      return { mod, memory: exports.memory };
    });
    const [{ mod, memory }, fontBuffers] = await Promise.all([
      modPromise,
      Promise.all(
        FONT_ASSETS.map(async ([role, url]) => {
          const res = await fetch(url);
          if (!res.ok) {
            throw new Error(`Failed to fetch font ${url} (${res.status})`);
          }
          return [role, new Uint8Array(await res.arrayBuffer())] as const;
        }),
      ),
    ]);
    for (const [role, bytes] of fontBuffers) {
      mod.register_font(role, bytes);
    }
    return { mod, memory };
  })().catch((error) => {
    wasmBootPromise = null;
    throw error;
  });
  return wasmBootPromise;
}

interface HeroPlinthWasmProps {
  example: Workspace;
  locale: SiteLocale;
  active: boolean;
}

export function HeroPlinthWasm({ locale, active, example }: HeroPlinthWasmProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const appRef = useRef<PlinthWasmInstance | null>(null);
  const memoryRef = useRef<WebAssembly.Memory | null>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<number>(0);
  const resizeTimerRef = useRef<number>(0);
  const appliedWasmScaleRef = useRef<number>(1);
  const exact1to1Ref = useRef<boolean>(true);
  const dprRef = useRef<number>(1);
  const composingRef = useRef(false);
  const touchRef = useRef<{ x: number; y: number; scrolling: boolean } | null>(null);
  const panelRef = useRef(false);

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [frame, setFrame] = useState<{ cssScale: number; width: number; height: number }>({
    cssScale: 1,
    width: WINDOW_W,
    height: WINDOW_H,
  });

  const appLocale = sourceLocale(locale);
  const m = useMessages();
  const dark = useSiteDark();
  const darkRef = useRef(dark);
  darkRef.current = dark;

  const flushSideEffects = useCallback((app: PlinthWasmInstance) => {
    const copied = app.take_clipboard();
    if (copied && typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(copied).catch(() => {});
    }
    const openUrl = app.take_open_url();
    if (openUrl && typeof window !== "undefined") {
      window.open(openUrl, "_blank", "noopener,noreferrer");
    }
    if (canvasRef.current) {
      canvasRef.current.style.cursor = app.cursor_css();
    }
  }, []);

  const paintFrame = useCallback(
    (app: PlinthWasmInstance, force = false) => {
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
        if (exact1to1Ref.current) {
          const dpr = dprRef.current || 1;
          const exactW = pw / dpr;
          const exactH = ph / dpr;
          setFrame((prev) =>
            Math.abs(prev.width - exactW) > 0.01 || Math.abs(prev.height - exactH) > 0.01
              ? { ...prev, width: exactW, height: exactH }
              : prev,
          );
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

  const cancelScheduled = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
  }, []);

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

  useEffect(() => {
    let cancelled = false;
    let instance: PlinthWasmInstance | null = null;

    (async () => {
      try {
        const { mod, memory } = await loadPlinthWasm();
        if (cancelled) return;
        const initialW = boxRef.current?.clientWidth || WINDOW_W;
        const geo = computeFrameGeometry(initialW);

        appliedWasmScaleRef.current = geo.wasmScale;
        exact1to1Ref.current = geo.exact1to1;
        dprRef.current = geo.dpr;
        setFrame({ cssScale: geo.cssScale, width: geo.width, height: geo.height });

        memoryRef.current = memory;
        instance = new mod.PlinthWasm(
          WINDOW_W,
          WINDOW_H,
          geo.wasmScale,
          darkRef.current,
          appLocale,
          example,
        );
        if (cancelled) {
          instance.free();
          return;
        }
        if (example === "journal") openJournal(instance, appLocale === "zh-CN");
        appRef.current = instance;
        setStatus("ready");
        paintFrame(instance, true);
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        console.error("Failed to start Plinth", err);
      }
    })();

    return () => {
      cancelled = true;
      cancelScheduled();
      if (resizeTimerRef.current) {
        window.clearTimeout(resizeTimerRef.current);
        resizeTimerRef.current = 0;
      }
      if (instance) {
        appRef.current = null;
        instance.free();
      }
    };
  }, [appLocale, attempt, cancelScheduled, paintFrame, example]);

  // Sync dark mode live when the user toggles the site theme while the dialog is open.
  useEffect(() => {
    const app = appRef.current;
    if (!app || status !== "ready") return;
    app.set_dark(dark);
    paintFrame(app, true);
    scheduleAfterInput();
  }, [dark, status, paintFrame, scheduleAfterInput]);

  // Keep the workspace alive between visits without ticking a hidden canvas.
  useEffect(() => {
    if (active && status === "ready") {
      if (window.matchMedia("(pointer:fine)").matches) {
        inputRef.current?.focus({ preventScroll: true });
      }
      stepAndSchedule();
    }
    return cancelScheduled;
  }, [active, status, stepAndSchedule, cancelScheduled]);

  // Keep Wasm buffer aligned 1:1 with physical CSS pixels across container resizes and DPR changes
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const syncGeometry = () => {
      const w = box.clientWidth;
      if (w <= 0) return;
      const geo = computeFrameGeometry(w);
      exact1to1Ref.current = geo.exact1to1;
      dprRef.current = geo.dpr;
      setFrame({ cssScale: geo.cssScale, width: geo.width, height: geo.height });

      const app = appRef.current;
      if (app && Math.abs(geo.wasmScale - appliedWasmScaleRef.current) > 0.002) {
        if (resizeTimerRef.current) {
          window.clearTimeout(resizeTimerRef.current);
        }
        resizeTimerRef.current = window.setTimeout(() => {
          resizeTimerRef.current = 0;
          const active = appRef.current;
          if (!active) return;
          active.resize(WINDOW_W, WINDOW_H, geo.wasmScale);
          appliedWasmScaleRef.current = geo.wasmScale;
          paintFrame(active, true);
        }, 80);
      }
    };

    syncGeometry();
    const ro = new ResizeObserver(syncGeometry);
    ro.observe(box);

    let cleanupMql: (() => void) | null = null;
    const armDprListener = () => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
      const mql = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      const onChange = () => {
        cleanupMql?.();
        syncGeometry();
        armDprListener();
      };
      mql.addEventListener("change", onChange, { once: true });
      cleanupMql = () => mql.removeEventListener("change", onChange);
    };
    armDprListener();

    return () => {
      ro.disconnect();
      cleanupMql?.();
      if (resizeTimerRef.current) {
        window.clearTimeout(resizeTimerRef.current);
        resizeTimerRef.current = 0;
      }
    };
  }, [paintFrame]);

  // Pass wheel scroll to Plinth only while an internal surface actually consumes it;
  // once internal scroll hits its bound (or on non-scrollable regions), let the page scroll.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      const app = appRef.current;
      if (!app) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = rect.width > 0 ? WINDOW_W / rect.width : 1;
      const scaleY = rect.height > 0 ? WINDOW_H / rect.height : 1;
      app.pointer_move((e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY);
      const mult = e.deltaMode === 1 ? 28 : e.deltaMode === 2 ? 320 : 1;
      const consumed = app.wheel(-e.deltaX * mult, -e.deltaY * mult);
      if (consumed) {
        e.preventDefault();
        e.stopPropagation();
        scheduleAfterInput();
      }
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [scheduleAfterInput]);

  const toCanvasCoords = (clientX: number, clientY: number): [number, number] => {
    const canvas = canvasRef.current;
    if (!canvas) return [0, 0];
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? WINDOW_W / rect.width : 1;
    const scaleY = rect.height > 0 ? WINDOW_H / rect.height : 1;
    return [(clientX - rect.left) * scaleX, (clientY - rect.top) * scaleY];
  };

  return (
    <div ref={boxRef} className="absolute inset-0 flex flex-col items-center justify-center">
      {/* 1:1 Physical-Pixel Native Wasm Frame */}
      <div
        style={{
          width: `${frame.width}px`,
          maxWidth: "100%",
          maxHeight: "100%",
          height: `${frame.height}px`,
          borderRadius: `${14 * frame.cssScale}px`,
        }}
        className="relative mx-auto overflow-hidden select-none bg-[#F5F5F7]"
      >
        <textarea
          ref={inputRef}
          aria-label={m.ui.editorInput}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onCompositionStart={() => {
            composingRef.current = true;
          }}
          onCompositionUpdate={(e) => {
            const app = appRef.current;
            if (!app) return;
            app.ime_preedit(e.data ?? "");
            scheduleAfterInput();
          }}
          onCompositionEnd={(e) => {
            composingRef.current = false;
            const app = appRef.current;
            if (app && e.data) {
              app.ime_commit(e.data);
              scheduleAfterInput();
            }
            if (inputRef.current) {
              inputRef.current.value = "";
            }
          }}
          onKeyDown={(e) => {
            const app = appRef.current;
            if (!app) return;
            if (
              e.key === "Tab" ||
              composingRef.current ||
              e.nativeEvent.isComposing ||
              e.key === "Process"
            ) {
              return;
            }
            // Let Escape dismiss an editor search before closing the enclosing dialog.
            if (e.key === "Escape" && !panelRef.current) return;
            if ((e.metaKey || e.ctrlKey) && ["p", "f", "h", ","].includes(e.key.toLowerCase())) {
              panelRef.current = true;
            } else if (e.key === "Escape" || e.key === "Enter") {
              panelRef.current = false;
            }
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "v") return;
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
          onInput={() => {
            if (!composingRef.current && inputRef.current) {
              inputRef.current.value = "";
            }
          }}
          onPaste={(e) => {
            const app = appRef.current;
            const text = e.clipboardData?.getData("text/plain");
            if (!app || !text) return;
            e.preventDefault();
            app.paste_text(text);
            scheduleAfterInput();
          }}
          className="pointer-events-none absolute top-4 left-4 z-0 size-1 opacity-0"
        />

        <canvas
          ref={canvasRef}
          style={{
            width: `${frame.width}px`,
            height: `${frame.height}px`,
          }}
          onPointerMove={(e) => {
            const app = appRef.current;
            if (!app) return;
            const [x, y] = toCanvasCoords(e.clientX, e.clientY);
            const touch = touchRef.current;
            if (e.pointerType === "touch" && touch) {
              if (!touch.scrolling && Math.hypot(x - touch.x, y - touch.y) < 10) return;
              app.pointer_move(touch.x, touch.y);
              app.wheel(x - touch.x, y - touch.y);
              touchRef.current = { x, y, scrolling: true };
            } else {
              app.pointer_move(x, y);
            }
            scheduleAfterInput();
          }}
          onPointerLeave={() => {
            const app = appRef.current;
            if (!app) return;
            app.pointer_leave();
            scheduleAfterInput();
          }}
          onPointerDown={(e) => {
            const app = appRef.current;
            if (!app) return;
            // Cancel the browser's fallback focus on the dialog after pointerdown.
            e.preventDefault();
            const [x, y] = toCanvasCoords(e.clientX, e.clientY);
            e.currentTarget.setPointerCapture?.(e.pointerId);
            if (e.pointerType === "touch") {
              touchRef.current = { x, y, scrolling: false };
              return;
            }
            inputRef.current?.focus({ preventScroll: true });
            app.pointer_down(e.button, x, y);
            scheduleAfterInput();
          }}
          onPointerUp={(e) => {
            const app = appRef.current;
            if (!app) return;
            const [x, y] = toCanvasCoords(e.clientX, e.clientY);
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            if (e.pointerType === "touch") {
              const tap = touchRef.current && !touchRef.current.scrolling;
              touchRef.current = null;
              if (!tap) return;
              inputRef.current?.focus({ preventScroll: true });
              app.pointer_down(e.button, x, y);
            }
            app.pointer_up(e.button, x, y);
            scheduleAfterInput();
          }}
          onContextMenu={(e) => e.preventDefault()}
          onPointerCancel={() => {
            touchRef.current = null;
          }}
          className="block touch-pinch-zoom"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] ring-1 ring-inset ring-[var(--site-border-15)]"
        />

        {status !== "ready" && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--fog)]">
            {status === "loading" ? (
              <span role="status" className="text-[13px] text-[var(--hint)]">
                {m.ui.loading}
              </span>
            ) : (
              <span className="max-w-md px-6 text-center font-mono text-[12px] text-[#8E8E93]">
                <button
                  type="button"
                  className="pill"
                  onClick={() => {
                    setStatus("loading");
                    setAttempt((value) => value + 1);
                  }}
                >
                  {m.ui.retryEditor}
                </button>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
