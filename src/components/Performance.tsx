import "@/app/performance.css";
import { AppWindow, ArrowUpRight, Download, FileCode2, MemoryStick, Package } from "lucide-react";
import { AppComparison } from "./BenchmarkPair";
import { sitePaths, type SiteLocale } from "@/lib/content";
import type { Messages } from "@/lib/messages";
import results from "../../public/benchmarks/writing.json";
import { PerformanceComparison } from "./PerformanceComparison";

const { metrics, macos_arm64 } = results;
const MiB = 1024 * 1024;
type BenchmarkProps = { locale: SiteLocale; copy: Messages["performance"] };

function Reading({
  value,
  unit = "ms",
  locale,
  digits = 2,
}: {
  value: number;
  unit?: string;
  locale: SiteLocale;
  digits?: number;
}) {
  return (
    <span className="timing">
      {value.toLocaleString(locale, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })}
      <small>{unit}</small>
    </span>
  );
}

function TestDevice() {
  return (
    <span className="test-device">
      Plinth v{results.version} · {results.device}
    </span>
  );
}

function AppTests({ locale, copy }: BenchmarkProps) {
  const tests = [
    [AppWindow, "launch", copy.blank, metrics.startup_blank_ms, "ms", 0],
    [MemoryStick, "footprint", copy.textFile, metrics.idle_huge_txt_mb, "MB", 0],
    [FileCode2, "large", copy.rust, metrics.startup_huge_rs_ms, "ms", 0],
    [Package, "package", "DMG · macOS · Apple Silicon", macos_arm64.dmg_bytes / MiB, "MiB", 2],
  ] as const;
  return (
    <section className="app-tests" id="app-performance">
      <div className="app-heading">
        <h3>{copy.app}</h3>
        <TestDevice />
      </div>
      <p className="bench-note">
        {copy.scenario} {copy.bundled}
      </p>
      <div className="app-grid">
        {tests.map(([Icon, key, detail, measured, unit, digits]) => (
          <article className="app-metric" key={key}>
            <AppComparison
              locale={locale}
              copy={copy}
              label={copy[key]}
              measured={measured}
              unit={unit}
              digits={digits}
              metric={key}
            >
              <div className="app-description">
                <Icon size={22} strokeWidth={1.65} aria-hidden />
                <h4>{copy[key]}</h4>
                <p>{detail}</p>
              </div>
            </AppComparison>
          </article>
        ))}
      </div>
      <p className="bench-note">Plinth · {copy.probe}</p>
    </section>
  );
}

export function PerformanceIntro({ locale, copy }: BenchmarkProps) {
  return (
    <section className="chapter speed-intro" id="performance">
      <div className="speed-layout">
        <PerformanceComparison locale={locale} copy={copy} />
      </div>
      <AppTests locale={locale} copy={copy} />
    </section>
  );
}

export function PerformanceReport({ locale, copy }: BenchmarkProps) {
  const documents = [
    [copy.article, metrics.live_typing_article_p95_ms, metrics.scroll_article_p95_ms],
    [copy.answer, metrics.typing_answer_50k_p95_ms, metrics.scroll_answer_50k_p95_ms],
    [copy.math, metrics.typing_formula_2k_p95_ms, metrics.scroll_formula_2k_p95_ms],
    ["5 MiB Markdown", metrics.typing_stress_md_p95_ms, metrics.scroll_stress_md_p95_ms],
  ] as const;
  const runs = [
    [copy.firstFrame, metrics.startup_article_ms],
    [copy.firstEdit, metrics.first_key_article_ms],
    [copy.paste, metrics.paste_article_ms],
    [copy.search1k, metrics.search_first_1k_ms],
    [copy.search10k, metrics.search_first_10k_ms],
  ] as const;
  return (
    <section className="gallery-group measurements" id="performance">
      <h2>
        <span>06</span>
        {copy.label} · {copy.text}
      </h2>
      <div className="report-meta">
        <TestDevice />
        <time dateTime={results.date}>{results.date}</time>
      </div>
      <div className="benchmark-layout">
        <PerformanceComparison copy={copy} locale={locale} />
        <div>
          <table>
            <caption>Plinth · {copy.measured}</caption>
            <thead>
              <tr>
                <th scope="col">{copy.sample}</th>
                <th scope="col">{copy.typing}</th>
                <th scope="col">{copy.scrolling}</th>
              </tr>
            </thead>
            <tbody>
              {documents.map(([name, typing, scrolling]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>
                    <Reading value={typing} locale={locale} />
                  </td>
                  <td>
                    <Reading value={scrolling} locale={locale} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="run-results">
            {runs.map(([name, ms]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <Reading value={ms} locale={locale} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="method-notes">
        <p className="bench-note">{copy.frames}</p>
        <p className="bench-note">{copy.runs}</p>
      </div>
      <AppTests locale={locale} copy={copy} />
      <div className="method-notes">
        <table>
          <caption>Plinth · {copy.measured}</caption>
          <thead>
            <tr>
              <th scope="col">{copy.sample}</th>
              <th scope="col">{copy.toFrame}</th>
              <th scope="col">{copy.scrolling}</th>
              <th scope="col">{copy.footprint}</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                [
                  "100 MiB TXT",
                  metrics.startup_huge_txt_ms,
                  metrics.scroll_huge_txt_p95_ms,
                  metrics.idle_huge_txt_mb,
                ],
                [
                  "132 MiB Rust",
                  metrics.startup_huge_rs_ms,
                  metrics.scroll_huge_rs_p95_ms,
                  metrics.idle_huge_rs_mb,
                ],
              ] as const
            ).map(([name, startup, scroll, memory]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>
                  <Reading value={startup} locale={locale} />
                </td>
                <td>
                  <Reading value={scroll} locale={locale} />
                </td>
                <td>
                  <Reading value={memory} locale={locale} digits={0} unit="MB" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="window-reading">
          <p>
            {copy.memory}{" "}
            <Reading value={metrics.window_article_13s_mb} unit="MB" locale={locale} digits={0} />
          </p>
          <p className="bench-note">{copy.memoryNote}</p>
        </div>
      </div>
      <div className="actions">
        <a className="text-link" download href="/benchmarks/writing.json">
          {copy.data} <Download size={16} />
        </a>
        <a className="text-link" href={sitePaths(locale).home + "#performance"}>
          {copy.demo} <ArrowUpRight size={16} />
        </a>
      </div>
    </section>
  );
}
