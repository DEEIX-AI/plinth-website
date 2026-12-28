import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, Link2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { IconTooltip } from "@/components/ui/tooltip";
import { getBuilderMessages } from "./i18n";
import { SEMANTIC_VARS } from "./tokens";
import type { BuilderLocale, BuilderState } from "./types";

interface RgbaTuple {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface HsvaTuple {
  h: number;
  s: number;
  v: number;
  a: number;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function parseHexColor(raw: string): RgbaTuple | null {
  const s = raw.trim();
  const hex = s.startsWith("#") ? s.slice(1) : s;
  if (hex.length !== 6 && hex.length !== 8) return null;
  if (!/^[0-9a-fA-F]+$/.test(hex)) return null;
  const num = Number.parseInt(hex, 16);
  if (hex.length === 6) {
    return {
      r: ((num >> 16) & 0xff) / 255,
      g: ((num >> 8) & 0xff) / 255,
      b: (num & 0xff) / 255,
      a: 1,
    };
  }
  return {
    r: ((num >>> 24) & 0xff) / 255,
    g: ((num >>> 16) & 0xff) / 255,
    b: ((num >>> 8) & 0xff) / 255,
    a: (num & 0xff) / 255,
  };
}

function formatHexColor(c: RgbaTuple): string {
  const ch = (v: number) => Math.round(clamp01(v) * 255).toString(16).padStart(2, "0").toUpperCase();
  const a = Math.round(clamp01(c.a) * 255);
  return a === 255
    ? `#${ch(c.r)}${ch(c.g)}${ch(c.b)}`
    : `#${ch(c.r)}${ch(c.g)}${ch(c.b)}${a.toString(16).padStart(2, "0").toUpperCase()}`;
}

function rgbaToHsva(c: RgbaTuple): HsvaTuple {
  const r = clamp01(c.r);
  const g = clamp01(c.g);
  const b = clamp01(c.b);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d > 1e-6) {
    if (max === r) h = 60 * (((g - b) / d + 6) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  const s = max <= 1e-6 ? 0 : d / max;
  return { h, s, v: max, a: clamp01(c.a) };
}

function hsvaToRgba(hsv: HsvaTuple): RgbaTuple {
  const h = ((hsv.h % 360) + 360) % 360;
  const s = clamp01(hsv.s);
  const v = clamp01(hsv.v);
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return { r: r + m, g: g + m, b: b + m, a: clamp01(hsv.a) };
}

function rgbaToHsla(c: RgbaTuple): { h: number; s: number; l: number; a: number } {
  const r = clamp01(c.r);
  const g = clamp01(c.g);
  const b = clamp01(c.b);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d <= 1e-6) return { h: 0, s: 0, l: Math.round(l * 100), a: Math.round(c.a * 100) };
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = 60 * (((g - b) / d + 6) % 6);
  else if (max === g) h = 60 * ((b - r) / d + 2);
  else h = 60 * ((r - g) / d + 4);
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100), a: Math.round(c.a * 100) };
}

function hslaToRgba(h: number, s: number, l: number, a: number): RgbaTuple {
  const sn = clamp01(s / 100);
  const ln = clamp01(l / 100);
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hp < 1) [r, g, b] = [c, x, 0];
  else if (hp < 2) [r, g, b] = [x, c, 0];
  else if (hp < 3) [r, g, b] = [0, c, x];
  else if (hp < 4) [r, g, b] = [0, x, c];
  else if (hp < 5) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return { r: r + m, g: g + m, b: b + m, a: clamp01(a / 100) };
}

const SWATCHES_DARK = [
  "#78AEF2",
  "#5B9BD5",
  "#4EC9B0",
  "#67C28C",
  "#D7BA7D",
  "#E29E56",
  "#E06C75",
  "#C678DD",
  "#9AA5CE",
  "#E6EAF0",
  "#232834",
  "#1A1E28",
];

const SWATCHES_LIGHT = [
  "#2557A7",
  "#3975B1",
  "#157A5A",
  "#2F7D32",
  "#B45309",
  "#B84A39",
  "#9D3B72",
  "#6D4C9D",
  "#4A5568",
  "#1F242D",
  "#F3F4F6",
  "#FAF8F5",
];

export interface ColorPickerPopoverProps {
  label: string;
  tomlKey: string;
  rawValue: string | null;
  resolvedHex: string;
  canLinkVar: boolean;
  nullable: boolean;
  state: BuilderState;
  locale: BuilderLocale;
  anchorRect: DOMRect;
  onChange: (value: string | null) => void;
  onClose: () => void;
}

export function ColorPickerPopover({
  label,
  tomlKey,
  rawValue,
  resolvedHex,
  canLinkVar,
  nullable,
  state,
  locale,
  anchorRect,
  onChange,
  onClose,
}: ColorPickerPopoverProps) {
  const m = getBuilderMessages(locale);
  const popRef = useRef<HTMLDivElement>(null);
  const svRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"hex" | "rgb" | "hsl">("hex");
  const [showVars, setShowVars] = useState(rawValue?.startsWith("$") ?? false);

  const initialRgba = useMemo(
    () => parseHexColor(resolvedHex) ?? { r: 0.22, g: 0.46, b: 0.69, a: 1 },
    [resolvedHex],
  );
  const [hsv, setHsv] = useState<HsvaTuple>(() => rgbaToHsva(initialRgba));
  const [hexInput, setHexInput] = useState(() => formatHexColor(initialRgba));
  const draggingSvRef = useRef(false);

  useEffect(() => {
    const parsed = parseHexColor(resolvedHex);
    if (parsed && !draggingSvRef.current) {
      setHsv((prev) => {
        const next = rgbaToHsva(parsed);
        if (next.s < 0.005 || next.v < 0.005) next.h = prev.h;
        return next;
      });
      setHexInput(formatHexColor(parsed));
    }
  }, [resolvedHex]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const handleDown = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    window.addEventListener("mousedown", handleDown);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("mousedown", handleDown);
    };
  }, [onClose]);

  const rgba = hsvaToRgba(hsv);
  const hsla = rgbaToHsla(rgba);
  const currentHex = formatHexColor(rgba);
  const hueBg = `hsl(${Math.round(hsv.h)}, 100%, 50%)`;

  const applyHsv = (next: HsvaTuple) => {
    setHsv(next);
    const hex = formatHexColor(hsvaToRgba(next));
    setHexInput(hex);
    onChange(hex);
  };

  const updateSvFromPointer = (clientX: number, clientY: number) => {
    const box = svRef.current?.getBoundingClientRect();
    if (!box) return;
    const s = clamp01((clientX - box.left) / box.width);
    const v = 1 - clamp01((clientY - box.top) / box.height);
    applyHsv({ ...hsv, s, v });
  };

  const popWidth = 264;
  const minTop = 54;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const left = Math.min(Math.max(12, anchorRect.right + 10), vw - popWidth - 12);
  const [top, setTop] = useState(() => Math.min(Math.max(minTop, anchorRect.top - 24), vh - 400));

  useLayoutEffect(() => {
    const el = popRef.current;
    if (!el) return;
    const h = el.getBoundingClientRect().height;
    const nextTop = Math.min(
      Math.max(minTop, anchorRect.top - 24),
      Math.max(minTop, window.innerHeight - h - 12),
    );
    setTop(nextTop);
  }, [anchorRect, showVars, mode]);

  const swatches = state.dark ? SWATCHES_DARK : SWATCHES_LIGHT;
  const isLinked = rawValue?.startsWith("$") ?? false;

  return (
    <div
      ref={popRef}
      className="tb-popover"
      style={{ position: "fixed", left, top, width: popWidth, zIndex: 60 }}
      role="dialog"
      aria-label={label}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold text-foreground truncate">{label}</div>
          <div className="font-mono text-[10.5px] text-muted-foreground truncate">{tomlKey}</div>
        </div>
        {nullable && rawValue !== null && (
          <IconTooltip label={m.picker.resetInherited}>
            <Button variant="ghost" size="icon-sm" onClick={() => onChange(null)}>
              <RotateCcw size={13} />
            </Button>
          </IconTooltip>
        )}
      </div>

      {/* 2D SV Picker */}
      <div
        ref={svRef}
        className="tb-sv-plane"
        style={{ backgroundColor: hueBg }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          draggingSvRef.current = true;
          updateSvFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (draggingSvRef.current) updateSvFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingSvRef.current = false;
        }}
      >
        <div className="tb-sv-white" />
        <div className="tb-sv-black" />
        <div
          className="tb-sv-thumb"
          style={{
            left: `${hsv.s * 100}%`,
            top: `${(1 - hsv.v) * 100}%`,
            backgroundColor: currentHex,
          }}
        />
      </div>

      {/* Hue & Alpha Sliders */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <span className="w-3 font-mono text-[10.5px] text-muted-foreground">H</span>
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={Math.round(hsv.h)}
            onChange={(e) => applyHsv({ ...hsv, h: Number(e.target.value) })}
            className="tb-range tb-range-hue"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 font-mono text-[10.5px] text-muted-foreground">A</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(hsv.a * 100)}
            onChange={(e) => applyHsv({ ...hsv, a: Number(e.target.value) / 100 })}
            className="tb-range"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(0,0,0,0), ${formatHexColor({ ...rgba, a: 1 })}), conic-gradient(#d4d4d8 25%, #fff 0 50%, #d4d4d8 0 75%, #fff 0)`,
              backgroundSize: "100% 100%, 8px 8px",
            }}
          />
        </div>
      </div>

      {/* Mode tabs */}
      <Tabs
        value={mode}
        onValueChange={(next) => {
          if (next === "hex" || next === "rgb" || next === "hsl") setMode(next);
        }}
      >
        <TabsList className="grid grid-cols-3 gap-0.5 rounded-md border-b-0 bg-secondary p-0.5">
          {(["hex", "rgb", "hsl"] as const).map((m) => (
            <TabsTab
              key={m}
              value={m}
              className="rounded-[4px] border-b-0 py-1 px-0 text-[10.5px] font-semibold data-[selected]:bg-card data-[selected]:text-foreground data-[selected]:shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
            >
              {m.toUpperCase()}
            </TabsTab>
          ))}
        </TabsList>
      </Tabs>

      {mode === "hex" && (
        <div className="flex items-center gap-1.5">
          <span className="tb-swatch-preview" style={{ backgroundColor: currentHex }} />
          <Input
            type="text"
            className="h-7.5 font-mono text-xs"
            value={hexInput}
            spellCheck={false}
            onChange={(e) => {
              const v = e.target.value;
              setHexInput(v);
              const parsed = parseHexColor(v);
              if (parsed) {
                setHsv(rgbaToHsva(parsed));
                onChange(formatHexColor(parsed));
              }
            }}
            onBlur={() => setHexInput(currentHex)}
          />
        </div>
      )}

      {mode === "rgb" && (
        <div className="grid grid-cols-4 gap-1.5">
          {(["r", "g", "b", "a"] as const).map((ch) => {
            const max = ch === "a" ? 100 : 255;
            const val = ch === "a" ? Math.round(rgba.a * 100) : Math.round(rgba[ch] * 255);
            return (
              <label key={ch} className="flex flex-col gap-0.5 text-[10px] text-muted-foreground">
                <span>{ch.toUpperCase()}</span>
                <Input
                  type="number"
                  min={0}
                  max={max}
                  value={String(val)}
                  className="h-[26px] px-1 font-mono text-[11px]"
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(max, Number(e.target.value) || 0));
                    const nextRgba = { ...rgba, [ch]: n / max };
                    setHsv(rgbaToHsva(nextRgba));
                    const hex = formatHexColor(nextRgba);
                    setHexInput(hex);
                    onChange(hex);
                  }}
                />
              </label>
            );
          })}
        </div>
      )}

      {mode === "hsl" && (
        <div className="grid grid-cols-4 gap-1.5">
          {(["h", "s", "l", "a"] as const).map((ch) => {
            const max = ch === "h" ? 360 : 100;
            const val = hsla[ch];
            return (
              <label key={ch} className="flex flex-col gap-0.5 text-[10px] text-muted-foreground">
                <span>{ch.toUpperCase()}</span>
                <Input
                  type="number"
                  min={0}
                  max={max}
                  value={String(val)}
                  className="h-[26px] px-1 font-mono text-[11px]"
                  onChange={(e) => {
                    const n = Math.max(0, Math.min(max, Number(e.target.value) || 0));
                    const nextHsl = { ...hsla, [ch]: n };
                    const nextRgba = hslaToRgba(nextHsl.h, nextHsl.s, nextHsl.l, nextHsl.a);
                    setHsv(rgbaToHsva(nextRgba));
                    const hex = formatHexColor(nextRgba);
                    setHexInput(hex);
                    onChange(hex);
                  }}
                />
              </label>
            );
          })}
        </div>
      )}

      {/* Quick swatches */}
      <div className="grid grid-cols-6 gap-1.5">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            className="tb-mini-swatch"
            style={{ backgroundColor: hex }}
            title={hex}
            onClick={() => {
              const parsed = parseHexColor(hex);
              if (parsed) {
                setHsv(rgbaToHsva(parsed));
                setHexInput(hex);
                onChange(hex);
              }
            }}
          />
        ))}
      </div>

      {/* Semantic variable linking */}
      {canLinkVar && (
        <>
          <Separator />
          <Collapsible open={showVars} onOpenChange={setShowVars}>
            <CollapsibleTrigger className="px-0.5 py-1 text-[11.5px] font-medium hover:bg-transparent">
              <span className="inline-flex items-center gap-1.5">
                <Link2 size={12} />
                {m.picker.linkToToken}
              </span>
              <span className="text-[11px] opacity-60">
                {isLinked ? rawValue : showVars ? "−" : "+"}
              </span>
            </CollapsibleTrigger>
            <CollapsiblePanel>
              <div className="mt-1 flex max-h-[150px] flex-col gap-0.5 overflow-y-auto">
                {SEMANTIC_VARS.map((v) => {
                  const resolved = state.resolved.palette[v.resolvedKey] ?? "#888888";
                  const active = rawValue === v.token;
                  return (
                    <button
                      key={v.token}
                      type="button"
                      className="flex w-full items-center gap-2 rounded-[5px] border-0 bg-transparent px-1.5 py-1 text-left text-[11px] text-foreground cursor-pointer hover:bg-accent data-[active=true]:bg-brand-soft data-[active=true]:text-brand"
                      data-active={active}
                      onClick={() => onChange(v.token)}
                    >
                      <span className="tb-var-dot" style={{ backgroundColor: resolved }} />
                      <span className="font-mono text-[10.5px] font-medium">{v.token}</span>
                      <span className="text-[10.5px] text-muted-foreground">
                        {m.semanticVars[v.token as keyof typeof m.semanticVars] ?? v.en}
                      </span>
                      {active && <Check size={12} className="ml-auto shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </CollapsiblePanel>
          </Collapsible>
        </>
      )}
    </div>
  );
}
