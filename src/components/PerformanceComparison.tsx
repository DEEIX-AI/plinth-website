"use client";

import { ArrowUpRight, Check, Columns2, CirclePlay, RotateCcw, SquarePen } from "lucide-react";
import { useContext, useRef, useState, type CSSProperties } from "react";
import { sitePaths, type SiteLocale } from "@/lib/content";
import type { Messages } from "@/lib/messages";
import results from "../../public/benchmarks/writing.json";
import { BenchmarkPair, ComparisonDelta, comparisonRows, webViewPresets } from "./BenchmarkPair";
import { DemoPlayer, HomeEditor, usePlayback } from "./Playback";

const { metrics } = results;

// The generated stress file repeats a heading and a paragraph every four lines.
// Show an excerpt, with its source line numbers, to illustrate one operation.
function Sample({ action }: { action: "scroll" | "type" | "open" }) {
  // Jump to a short excerpt near the end for the scrolling illustration.
  const offset = action === "scroll" ? results.samples.stress_md.lines - 20 : 0;
  return (
    <div className="sample-page" data-action={action} lang="en">
      {Array.from({ length: action === "scroll" ? 4 : 1 }, (_, i) => (
        <div key={i}>
          <div className="sample-heading">
            <small>{offset + 4 * i + 1}</small>Note{!i && action === "type" && <span>s</span>}
          </div>
          <div>
            <small>{offset + 4 * i + 3}</small>Markdown <b>writing</b> and <u>links</u>.
          </div>
        </div>
      ))}
    </div>
  );
}

export function PerformanceComparison({
  locale,
  copy,
}: {
  locale: SiteLocale;
  copy: Messages["performance"];
}) {
  const openEditor = useContext(HomeEditor);
  const [selected, setSelected] = useState(0);
  const [replay, setReplay] = useState(0);
  const [video, setVideo] = useState(false);
  const chart = useRef<HTMLDivElement>(null);
  const { visible, enabled, ready } = usePlayback(chart);
  const tests = [
    [copy.scrollTab, copy.scrolling, "scroll_stress_md_p95_ms", "scroll"],
    [copy.inputTab, copy.typing, "typing_stress_md_p95_ms", "type"],
    [copy.openTab, copy.toFrame, "startup_stress_md_ms", "open"],
  ] as const;
  const [, label, metric, action] = tests[selected];
  const [scenario, setScenario] = useState(webViewPresets);
  const rows = comparisonRows(locale, metrics[metric], scenario[action]);
  const running = visible && enabled && !video;
  function play(index: number) {
    setSelected(index);
    setVideo(false);
    setReplay((n) => n + 1);
  }
  return (
    <>
      <div className="speed-copy">
        {openEditor && (
          <h2 className="eyebrow">
            03 <i /> {copy.label} · {copy.text}
          </h2>
        )}
        <h3>
          {copy.title.replace("{lines}", results.samples.stress_md.lines.toLocaleString(locale))}
        </h3>
        <p>{copy.lead}</p>
        <div className="stress-comparison" ref={chart}>
          <div className="stress-options" role="group" aria-label={copy.text}>
            {tests.map(([name], i) => (
              <button
                type="button"
                disabled={!ready}
                key={name}
                onClick={() => play(i)}
                aria-pressed={i === selected}
              >
                {name}
              </button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div className="metric-summary">
              <div className="stress-caption">
                <span>{label}</span>
                <button type="button" disabled={!ready} onClick={() => play(selected)}>
                  <RotateCcw size={14} aria-hidden /> {copy.replay}
                </button>
              </div>
              <ComparisonDelta rows={rows} locale={locale} copy={copy} />
            </div>
            <BenchmarkPair
              key={action}
              rows={rows}
              label={label}
              copy={copy}
              running={running}
              replay={replay}
              preset={webViewPresets[action]}
              value={scenario[action]}
              onChange={(value) => {
                setScenario((previous) => ({ ...previous, [action]: value }));
                play(selected);
              }}
            />
          </div>
          <p className="bench-note">
            {copy.scenario} <span className="slow-motion-note">{copy.slow}</span>
          </p>
        </div>
        {openEditor && (
          <a href={sitePaths(locale).home + "#performance"} className="text-link">
            {copy.method} <ArrowUpRight size={16} />
          </a>
        )}
      </div>
      {openEditor && (
        <figure>
          {video ? (
            <DemoPlayer id="scroll" label={copy.tryLong} locale={locale} requested />
          ) : (
            <div className="demo-frame" key={replay} aria-hidden="true">
              <div className="simulation" data-running={running}>
                <div className="sample-file">
                  <span>
                    <i />
                    <i />
                    <i />
                  </span>
                  stress-5m.md
                  <small>5 MiB</small>
                </div>
                {rows.map(({ name, display, duration }) => (
                  <div
                    className="sample-window"
                    key={name}
                    style={{ "--duration": duration } as CSSProperties}
                  >
                    <div className="sample-toolbar">
                      <span>{name}</span>
                      <span>
                        {display} ms <Check size={16} strokeWidth={2.5} />
                      </span>
                    </div>
                    <div className="sample-viewport">
                      <Sample action={action} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <figcaption>
            <button
              type="button"
              disabled={!ready}
              className="text-link"
              onClick={() => (video ? play(selected) : setVideo(true))}
            >
              {video ? (
                <>
                  <Columns2 size={16} />
                  {copy.compare}
                </>
              ) : (
                <>
                  <CirclePlay size={16} />
                  {copy.demo}
                </>
              )}
            </button>
            <button
              type="button"
              disabled={!ready}
              className="text-link"
              aria-haspopup="dialog"
              onClick={() => openEditor("scroll")}
            >
              <SquarePen size={16} />
              {copy.tryLong}
            </button>
          </figcaption>
        </figure>
      )}
    </>
  );
}
