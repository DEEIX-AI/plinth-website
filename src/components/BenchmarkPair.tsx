"use client";

import { Check, Pencil, RotateCcw } from "lucide-react";
import { useState, type SubmitEvent, type ReactNode } from "react";
import type { SiteLocale } from "@/lib/content";
import type { Messages } from "@/lib/messages";

// Scenario inputs only. The downloadable report contains exclusively Plinth measurements.
export const webViewPresets = {
  scroll: 16.7,
  type: 50,
  open: 1000,
  launch: 500,
  footprint: 150,
  large: 1000,
  package: 150,
};

// The bars and the document preview share the same proportional timeline.
const playbackMs = 1100;

type Copy = Messages["performance"];
type Unit = "ms" | "MB" | "MiB";

export function comparisonRows(
  locale: SiteLocale,
  measured: number,
  simulated: number,
  digits = 2,
) {
  const rounded = Number(measured.toFixed(digits));
  const max = Math.max(rounded, simulated);
  function row(name: string, value: number, precision: number) {
    const ratio = value / max;
    return {
      name,
      value,
      display: value.toLocaleString(locale, { maximumFractionDigits: precision }),
      width: ratio * 100 + "%",
      duration: ratio * playbackMs + "ms",
    };
  }
  return [row("Plinth", rounded, digits), row("WebView", simulated, 2)];
}

type PairProps = {
  rows: ReturnType<typeof comparisonRows>;
  label: string;
  copy: Copy;
  unit?: Unit;
  preset: number;
  value: number;
  onChange: (next: number) => void;
  running?: boolean;
  replay?: number;
};

// Compute from the displayed pair so matching numbers also yield matching bars.
export function ComparisonDelta({
  rows,
  locale,
  copy,
  unit = "ms",
}: Pick<PairProps, "rows" | "copy" | "unit"> & { locale: SiteLocale }) {
  const [plinth, webView] = rows;
  const difference = plinth.value - webView.value;
  const relative = difference / webView.value;
  const amount =
    Math.abs(difference).toLocaleString(locale, { maximumFractionDigits: 2 }) + " " + unit;
  const less =
    unit === "ms" ? copy.timeSaved : unit === "MB" ? copy.memorySaved : copy.downloadSaved;
  const detail =
    difference === 0 ? copy.equal : (difference < 0 ? less : copy.more).replace("{value}", amount);
  const percent = relative.toLocaleString(locale, {
    style: "percent",
    maximumFractionDigits: 1,
    signDisplay: "exceptZero",
  });
  return (
    <div className="comparison-delta" data-lower={difference < 0} aria-live="polite">
      <strong>{percent}</strong>
      <span>{detail}</span>
    </div>
  );
}

export function BenchmarkPair({
  rows,
  label,
  copy,
  unit = "ms",
  preset,
  value,
  onChange,
  running,
  replay,
}: PairProps) {
  const [editing, setEditing] = useState(false);
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("scenario") as HTMLInputElement;
    onChange(input.valueAsNumber);
    setEditing(false);
  }
  const editLabel = copy.edit + " · " + label + " (" + unit + ")";
  return (
    <dl className="stress-tracks" data-running={running} aria-label={label}>
      {rows.map(({ name, display, width, duration }, i) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>
            {i === 1 && editing ? (
              <form
                onSubmit={submit}
                onKeyDown={(event) => {
                  if (event.key === "Escape") setEditing(false);
                }}
              >
                <input
                  required
                  autoFocus
                  type="number"
                  name="scenario"
                  aria-label={editLabel}
                  defaultValue={value}
                  min="0.01"
                  max="99999"
                  step="0.01"
                  onFocus={(event) => event.target.select()}
                />
                {unit}
                <button type="submit" aria-label={copy.apply} title={copy.apply}>
                  <Check size={16} />
                </button>
                <button
                  type="button"
                  aria-label={copy.reset}
                  title={copy.reset}
                  onClick={() => {
                    onChange(preset);
                    setEditing(false);
                  }}
                >
                  <RotateCcw size={14} />
                </button>
              </form>
            ) : i === 1 ? (
              <button
                type="button"
                title={copy.edit}
                aria-label={editLabel + " · " + display}
                onClick={() => setEditing(true)}
              >
                <Pencil size={13} aria-hidden />
                <b>{display}</b> {unit}
              </button>
            ) : (
              <>
                <b>{display}</b> {unit}
              </>
            )}
          </dd>
          <dd className="stress-track" aria-hidden="true">
            <i key={replay} style={{ width, animationDuration: duration }} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function AppComparison({
  locale,
  copy,
  label,
  measured,
  unit,
  digits,
  metric,
  children,
}: {
  children: ReactNode;
  locale: SiteLocale;
  copy: Copy;
  label: string;
  measured: number;
  unit: Unit;
  digits: number;
  metric: keyof typeof webViewPresets;
}) {
  const preset = webViewPresets[metric];
  const [value, setValue] = useState(preset);
  const rows = comparisonRows(locale, measured, value, digits);
  return (
    <>
      <div className="metric-summary">
        {children}
        <ComparisonDelta rows={rows} unit={unit} locale={locale} copy={copy} />
      </div>
      <BenchmarkPair
        copy={copy}
        label={label}
        unit={unit}
        rows={rows}
        preset={preset}
        value={value}
        onChange={setValue}
      />
    </>
  );
}
