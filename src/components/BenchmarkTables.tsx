import type { SiteLocale } from "@/lib/content";
import { getMessages } from "@/lib/messages";
import results from "../../public/benchmarks/writing.json";

const { metrics, macos_arm64 } = results;
const MiB = 1024 * 1024;

export function BenchmarkMeta() {
  return (
    <span className="feat-meta">
      Plinth v{results.version} · {results.device} ·{" "}
      <time dateTime={results.date}>{results.date}</time>
    </span>
  );
}

export function BenchmarkTables({
  locale,
  detailed = false,
}: {
  locale: SiteLocale;
  detailed?: boolean;
}) {
  const copy = getMessages(locale).performance;
  const integer = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const decimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const fmt = (value: number, digits: 0 | 2 = 2) => (digits === 0 ? integer : decimal).format(value);

  const headlineStats = [
    {
      label: copy.launch,
      value: `${fmt(metrics.startup_blank_ms, 0)} ms`,
      detail: copy.blank,
    },
    {
      label: copy.footprint,
      value: `${fmt(metrics.idle_huge_txt_mb, 0)} MB`,
      detail: copy.textFile,
    },
    {
      label: copy.large,
      value: `${fmt(metrics.startup_huge_rs_ms, 0)} ms`,
      detail: "132 MiB Rust",
    },
    {
      label: copy.package,
      value: `${fmt(macos_arm64.dmg_bytes / MiB)} MiB`,
      detail: "macOS · Apple Silicon",
    },
  ];

  const textBenchRows = [
    [copy.article, metrics.live_typing_article_p95_ms, metrics.scroll_article_p95_ms],
    [copy.answer, metrics.typing_answer_50k_p95_ms, metrics.scroll_answer_50k_p95_ms],
    [copy.math, metrics.typing_formula_2k_p95_ms, metrics.scroll_formula_2k_p95_ms],
    ["5 MiB Markdown", metrics.typing_stress_md_p95_ms, metrics.scroll_stress_md_p95_ms],
  ] as const;

  const largeFileRows = [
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
  ] as const;

  const appBenchRows: [string, string][] = [
    [copy.firstFrame, `${fmt(metrics.startup_article_ms)} ms`],
    [copy.firstEdit, `${fmt(metrics.first_key_article_ms)} ms`],
    [copy.paste, `${fmt(metrics.paste_article_ms)} ms`],
    [copy.search1k, `${fmt(metrics.search_first_1k_ms)} ms`],
    [copy.search10k, `${fmt(metrics.search_first_10k_ms)} ms`],
    [copy.memory, `${fmt(metrics.window_article_13s_mb, 0)} MB`],
  ];
  if (detailed) {
    for (const [name, startup, , memory] of largeFileRows) {
      appBenchRows.push([
        `${name} (${copy.toFrame} / ${copy.footprint})`,
        `${fmt(startup, 0)} ms · ${fmt(memory, 0)} MB`,
      ]);
    }
  }

  return (
    <>
      <dl className="feat-stats">
        {headlineStats.map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
            <small>{stat.detail}</small>
          </div>
        ))}
      </dl>

      <div className="feat-perf-grid">
        <div className="feat-panel">
          <h3 className="feat-panel-title">
            Plinth · {copy.text} ({copy.measured})
          </h3>
          <div className="feat-table-wrap">
            <table className="feat-table">
              <thead>
                <tr>
                  <th scope="col">{copy.sample}</th>
                  <th scope="col">{copy.typing}</th>
                  <th scope="col">{copy.scrolling}</th>
                </tr>
              </thead>
              <tbody>
                {textBenchRows.map(([name, typing, scrolling]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    <td>{fmt(typing)} ms</td>
                    <td>{fmt(scrolling)} ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {detailed && (
            <div className="feat-table-wrap feat-table-sub">
              <table className="feat-table">
                <thead>
                  <tr>
                    <th scope="col">{copy.sample}</th>
                    <th scope="col">{copy.toFrame}</th>
                    <th scope="col">{copy.scrolling}</th>
                    <th scope="col">{copy.footprint}</th>
                  </tr>
                </thead>
                <tbody>
                  {largeFileRows.map(([name, startup, scroll, memory]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td>{fmt(startup, 0)} ms</td>
                      <td>{fmt(scroll)} ms</td>
                      <td>{fmt(memory, 0)} MB</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {detailed && <p className="feat-note">{copy.frames}</p>}
        </div>

        <div className="feat-panel">
          <h3 className="feat-panel-title">Plinth · {copy.app}</h3>
          <dl className="feat-kv">
            {appBenchRows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {detailed && <p className="feat-note">{copy.runs}</p>}
        </div>
      </div>
    </>
  );
}
