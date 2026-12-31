import { ChevronDown } from "lucide-react";
import type { SiteLocale } from "@/lib/content";
import { getMessages } from "@/lib/messages";
import results from "../../public/benchmarks/writing.json";

const { metrics, macos_arm64, comparison } = results;
const MiB = 1024 * 1024;
const FRAME_BUDGET_MS = 8.33;

export function BenchmarkMeta() {
  return (
    <span className="feat-meta">
      Plinth v{results.version} · {results.device} ·{" "}
      <time dateTime={results.date}>{results.date}</time>
    </span>
  );
}

function MathViz() {
  return (
    <svg viewBox="0 0 184 96" className="perf-viz-svg" aria-hidden="true">
      <defs>
        <pattern id="perf-oob-stripe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="rgba(217,119,6,0.16)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(217,119,6,0.48)" strokeWidth="2.4" />
        </pattern>
      </defs>
      <text x="0" y="13" className="pv-label-strong">Plinth</text>
      <rect x="52" y="5" width="4" height="10" rx="2" className="pv-accent" />
      <text x="61" y="13" className="pv-val-accent">51M</text>

      <text x="0" y="37" className="pv-label">Obsidian</text>
      <rect x="52" y="29" width="12" height="10" rx="2" className="pv-muted" />
      <text x="69" y="37" className="pv-val">368M</text>

      <text x="0" y="61" className="pv-label">Typora</text>
      <rect x="52" y="53" width="84" height="10" rx="2" className="pv-muted" />
      <text x="141" y="61" className="pv-val">3.2G</text>

      <text x="0" y="85" className="pv-label">MarkText</text>
      <rect x="52" y="77" width="96" height="10" rx="2" fill="url(#perf-oob-stripe)" stroke="rgba(217,119,6,0.62)" strokeWidth="0.9" strokeDasharray="3 2" />
      <text x="153" y="85" className="pv-val-alert">OOM</text>
    </svg>
  );
}

function VaultViz() {
  return (
    <svg viewBox="0 0 184 96" className="perf-viz-svg" aria-hidden="true">
      <text x="0" y="12" className="pv-label">Search 10K notes (TTFR)</text>
      <line x1="0" y1="30" x2="178" y2="30" className="pv-axis" strokeWidth="1.5" />
      <line x1="0" y1="30" x2="15" y2="30" className="pv-accent-stroke" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="15" cy="30" r="6.5" className="pv-accent-halo" />
      <circle cx="15" cy="30" r="3.5" className="pv-accent" />
      <text x="27" y="25" className="pv-val-accent">16.3 ms</text>
      <text x="0" y="45" className="pv-tick">0 ms</text>
      <text x="148" y="45" className="pv-tick">200 ms</text>

      <line x1="0" y1="56" x2="180" y2="56" className="pv-grid" strokeDasharray="2 3" />
      <text x="0" y="70" className="pv-label-strong">Plinth</text>
      <rect x="52" y="62" width="7" height="9" rx="2" className="pv-accent" />
      <text x="64" y="70" className="pv-val-accent">46 MB</text>

      <text x="0" y="89" className="pv-label">Obsidian</text>
      <rect x="52" y="81" width="90" height="9" rx="2" className="pv-muted" />
      <text x="147" y="89" className="pv-val">754 MB</text>
    </svg>
  );
}

function FrameBudgetViz() {
  const scale = (ms: number) => Math.max(4, Math.round((ms / FRAME_BUDGET_MS) * 102));
  const bars = [
    ["Math", 0.66, "0.66"],
    ["Type", 0.8, "0.80"],
    ["IME", 0.88, "0.88"],
    ["P95", 1.1, "1.10"],
  ] as const;
  return (
    <svg viewBox="0 0 184 96" className="perf-viz-svg" aria-hidden="true">
      <line x1="142" y1="4" x2="142" y2="86" className="pv-limit" strokeWidth="1.2" strokeDasharray="3 3" />
      <text x="146" y="13" className="pv-tick">8.33</text>
      <text x="146" y="23" className="pv-tick">ms</text>
      <text x="146" y="84" className="pv-tick">120Hz</text>
      {bars.map(([label, ms, text], i) => {
        const y = 10 + i * 20;
        const w = scale(ms);
        return (
          <g key={label}>
            <text x="0" y={y + 8} className="pv-label">{label}</text>
            <rect x="38" y={y} width="104" height="9" rx="2" className="pv-track" />
            <rect x="38" y={y} width={w} height="9" rx="2" className="pv-accent" />
            <text x={44 + w} y={y + 8} className="pv-val-accent">{text}</text>
          </g>
        );
      })}
    </svg>
  );
}

function BundleViz() {
  const apps = [
    { name: "Plinth", blocks: 1, text: "29M", accent: true },
    { name: "Typora", blocks: 1, text: "41M", accent: false },
    { name: "MarkText", blocks: 8, text: "429M", accent: false },
    { name: "Obsidian", blocks: 10, text: "525M", accent: false },
  ] as const;
  return (
    <svg viewBox="0 0 184 96" className="perf-viz-svg" aria-hidden="true">
      {apps.map((app, rowIdx) => {
        const y = 6 + rowIdx * 23;
        return (
          <g key={app.name}>
            <text x="0" y={y + 9} className={app.accent ? "pv-label-strong" : "pv-label"}>{app.name}</text>
            {Array.from({ length: 10 }).map((_, b) => {
              const filled = b < app.blocks;
              return (
                <rect
                  key={b}
                  x={52 + b * 10}
                  y={y + 1}
                  width="7.5"
                  height="10"
                  rx="1.5"
                  className={filled ? (app.accent ? "pv-accent" : "pv-muted") : "pv-track"}
                />
              );
            })}
            <text x="156" y={y + 9} className={app.accent ? "pv-val-accent" : "pv-val"}>{app.text}</text>
          </g>
        );
      })}
    </svg>
  );
}

interface BattleRow {
  app: string;
  valueText: string;
  subText?: string;
  pct: number;
  plinth?: boolean;
  fail?: boolean;
}

interface BattleCard {
  key: string;
  title: string;
  badge: string;
  rows: BattleRow[];
}

export function BenchmarkTables({
  locale,
}: {
  locale: SiteLocale;
  detailed?: boolean;
}) {
  const copy = getMessages(locale).performance;
  const b = copy.battles;
  const fp = copy.framesPanel;
  const integer = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const oneDecimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const twoDecimal = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const fmt = (value: number, digits: 0 | 1 | 2 = 2) =>
    (digits === 0 ? integer : digits === 1 ? oneDecimal : twoDecimal).format(value);

  const cards = [
    {
      index: "01",
      label: copy.cards.math.label,
      value: `${fmt(metrics.footprint_formula_5k_mb, 0)} MB`,
      badge: copy.cards.math.badge,
      detail: copy.cards.math.detail,
      viz: <MathViz />,
    },
    {
      index: "02",
      label: copy.cards.vault.label,
      value: `${fmt(metrics.search_first_10k_ms, 1)} ms`,
      badge: copy.cards.vault.badge,
      detail: copy.cards.vault.detail,
      viz: <VaultViz />,
    },
    {
      index: "03",
      label: copy.cards.ime.label,
      value: `${fmt(metrics.ime_article_p50_ms, 2)} ms`,
      badge: copy.cards.ime.badge,
      detail: copy.cards.ime.detail,
      viz: <FrameBudgetViz />,
    },
    {
      index: "04",
      label: copy.cards.scale.label,
      value: `${fmt(macos_arm64.dmg_bytes / MiB, 2)} MiB`,
      badge: copy.cards.scale.badge,
      detail: copy.cards.scale.detail,
      viz: <BundleViz />,
    },
  ];

  const sc = comparison.scenarios;
  const pct = (val: number, max: number) => Math.max(2, Math.min(100, (val / max) * 100));

  const battleCards: BattleCard[] = [
    {
      key: "math5k",
      title: b.rows.math5k,
      badge: b.multipliers.math5k,
      rows: [
        { app: "Plinth", valueText: `${fmt(sc.formula_5k.plinth.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.formula_5k.plinth.peak_rss_mb, 0)} MB RSS`, pct: pct(51, 3244), plinth: true },
        { app: "Obsidian", valueText: `${fmt(sc.formula_5k.obsidian.footprint_mb ?? 0, 0)} MB¹`, subText: `${fmt(sc.formula_5k.obsidian.peak_rss_mb, 0)} MB RSS`, pct: pct(368.1, 3244) },
        { app: "Typora", valueText: `${fmt(sc.formula_5k.typora.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.formula_5k.typora.peak_rss_mb, 0)} MB RSS · 23.0 s`, pct: 100 },
        { app: "MarkText", valueText: b.rssAbort, subText: `> ${fmt(sc.formula_5k.marktext.peak_rss_mb, 0)} MB RSS`, pct: 100, fail: true },
      ],
    },
    {
      key: "math2k",
      title: b.rows.math2k,
      badge: b.multipliers.math2k,
      rows: [
        { app: "Plinth", valueText: `${fmt(sc.formula_2k.plinth.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.formula_2k.plinth.peak_rss_mb, 0)} MB RSS`, pct: pct(46, 3408.9), plinth: true },
        { app: "Obsidian", valueText: `${fmt(sc.formula_2k.obsidian.footprint_mb ?? 0, 0)} MB¹`, subText: `${fmt(sc.formula_2k.obsidian.peak_rss_mb, 0)} MB RSS`, pct: pct(351.1, 3408.9) },
        { app: "Typora", valueText: `${fmt(sc.formula_2k.typora.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.formula_2k.typora.peak_rss_mb, 0)} MB RSS · 13.2 s`, pct: pct(1429, 3408.9) },
        { app: "MarkText", valueText: `${fmt(sc.formula_2k.marktext.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.formula_2k.marktext.peak_rss_mb, 0)} MB RSS · 16.1 s`, pct: 100 },
      ],
    },
    {
      key: "vault10k",
      title: b.rows.vault10k,
      badge: b.multipliers.vault10k,
      rows: [
        { app: "Plinth", valueText: `${fmt(sc.vault_10k.plinth.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.vault_10k.plinth.peak_rss_mb, 0)} MB RSS · 16.3 ms`, pct: pct(46, 754.1), plinth: true },
        { app: "Typora", valueText: `${fmt(sc.vault_10k.typora.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.vault_10k.typora.peak_rss_mb, 0)} MB RSS`, pct: pct(230, 754.1) },
        { app: "Obsidian", valueText: `${fmt(sc.vault_10k.obsidian.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.vault_10k.obsidian.peak_rss_mb, 0)} MB RSS · 21.5 s`, pct: 100 },
        { app: "MarkText", valueText: b.timeout40, pct: 100, fail: true },
      ],
    },
    {
      key: "richMix",
      title: b.rows.richMix,
      badge: b.multipliers.richMix,
      rows: [
        { app: "Plinth", valueText: `${fmt(sc.rich_mix.plinth.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.rich_mix.plinth.peak_rss_mb, 0)} MB RSS`, pct: pct(49, 755.9), plinth: true },
        { app: "Typora", valueText: `${fmt(sc.rich_mix.typora.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.rich_mix.typora.peak_rss_mb, 0)} MB RSS · 8.4 s`, pct: pct(322, 755.9) },
        { app: "Obsidian", valueText: `${fmt(sc.rich_mix.obsidian.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.rich_mix.obsidian.peak_rss_mb, 0)} MB RSS`, pct: pct(344.1, 755.9) },
        { app: "MarkText", valueText: `${fmt(sc.rich_mix.marktext.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.rich_mix.marktext.peak_rss_mb, 0)} MB RSS`, pct: 100 },
      ],
    },
    {
      key: "scale32mb",
      title: b.rows.scale32mb,
      badge: b.multipliers.scale32mb,
      rows: [
        { app: "Plinth", valueText: `${fmt(sc.scale_32mb.plinth.footprint_mb ?? 0, 0)} MB²`, subText: `${fmt(sc.scale_32mb.plinth.peak_rss_mb, 0)} MB RSS`, pct: pct(50, 647), plinth: true },
        { app: "Typora", valueText: `${fmt(sc.scale_32mb.typora.footprint_mb ?? 0, 0)} MB`, subText: `${fmt(sc.scale_32mb.typora.peak_rss_mb, 0)} MB RSS · 10.4 s`, pct: 100 },
        { app: "Obsidian", valueText: b.timeout30, pct: 100, fail: true },
        { app: "MarkText", valueText: b.timeout30, pct: 100, fail: true },
      ],
    },
    {
      key: "bundle",
      title: b.rows.bundle,
      badge: b.multipliers.bundle,
      rows: [
        { app: "Plinth", valueText: `${fmt(comparison.apps.plinth.bundle_mib, 1)} MiB`, subText: `${fmt(macos_arm64.dmg_bytes / MiB, 2)} MiB DMG`, pct: pct(28.79, 525.32), plinth: true },
        { app: "Typora", valueText: `${fmt(comparison.apps.typora.bundle_mib, 1)} MiB`, pct: pct(41.28, 525.32) },
        { app: "MarkText", valueText: `${fmt(comparison.apps.marktext.bundle_mib, 1)} MiB`, pct: pct(428.91, 525.32) },
        { app: "Obsidian", valueText: `${fmt(comparison.apps.obsidian.bundle_mib, 1)} MiB`, pct: 100 },
      ],
    },
  ];

  const frameRows = [
    [fp.rows.articleType, metrics.typing_article_p50_ms, metrics.live_typing_article_p95_ms, metrics.typing_article_max_ms],
    [fp.rows.ime, metrics.ime_article_p50_ms, metrics.ime_article_p95_ms, metrics.ime_article_max_ms],
    [fp.rows.formula5kType, metrics.typing_formula_5k_p50_ms, metrics.typing_formula_5k_p95_ms, metrics.typing_formula_5k_max_ms],
    [fp.rows.formula5kScroll, metrics.scroll_formula_5k_p50_ms, metrics.scroll_formula_5k_p95_ms, metrics.scroll_formula_5k_max_ms],
    [fp.rows.richMixScroll, metrics.scroll_rich_mix_p50_ms, metrics.scroll_rich_mix_p95_ms, metrics.scroll_rich_mix_max_ms],
    [fp.rows.scale10mbScroll, metrics.scroll_scale_10mb_p50_ms, metrics.scroll_scale_10mb_p95_ms, metrics.scroll_scale_10mb_max_ms],
  ] as const;

  return (
    <>
      <div className="perf-showcase">
        {cards.map((card) => (
          <article key={card.index} className="perf-card">
            <div className="perf-card-info">
              <div className="perf-card-eyebrow">
                <span>{card.index}</span> · {card.label}
              </div>
              <div className="perf-card-figure">
                <strong className="perf-card-value">{card.value}</strong>
                <span className="perf-badge">{card.badge}</span>
              </div>
              <p className="perf-card-detail">{card.detail}</p>
            </div>
            <div className="perf-card-viz">{card.viz}</div>
          </article>
        ))}
      </div>

      <div className="perf-expand-bar">
        <span className="perf-expand-summary">{copy.toggle.summary}</span>
        <button
          type="button"
          className="pill perf-expand-btn"
          data-perf-toggle=""
          data-expand-label={copy.toggle.expand}
          data-collapse-label={copy.toggle.collapse}
          aria-expanded="true"
          aria-controls="perf-full-details"
        >
          <span data-perf-toggle-label="">{copy.toggle.collapse}</span>
          <ChevronDown size={15} strokeWidth={1.9} className="perf-expand-chevron" aria-hidden="true" />
        </button>
      </div>

      <div id="perf-full-details" className="perf-details">
        <div className="perf-battles-head">
          <h3 className="feat-panel-title">{b.title}</h3>
          <span className="perf-battles-sub">{b.subtitle}</span>
        </div>

        <div className="perf-battle-grid">
          {battleCards.map((card) => (
            <article key={card.key} className="perf-battle-card">
              <div className="perf-battle-head">
                <h4>{card.title}</h4>
                <span className="perf-badge">{card.badge}</span>
              </div>
              <div className="perf-battle-rows">
                {card.rows.map((row) => (
                  <div key={row.app} className={`perf-battle-row${row.plinth ? " is-plinth" : ""}`}>
                    <div className="perf-battle-row-top">
                      <span className="perf-battle-app">{row.app}</span>
                      <span className={`perf-battle-val${row.fail ? " is-fail" : ""}`}>
                        {row.valueText}
                        {row.subText && <small>{row.subText}</small>}
                      </span>
                    </div>
                    <div className="perf-bar-track" aria-hidden="true">
                      <div
                        className={`perf-bar-fill${row.plinth ? " perf-bar-fill-plinth" : ""}${row.fail ? " perf-bar-fill-fail" : ""}`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="feat-panel perf-frames-panel">
          <div className="perf-battles-head">
            <h3 className="feat-panel-title">{fp.title}</h3>
            <span className="perf-battles-sub">{fp.subtitle}</span>
          </div>
          <div className="feat-table-wrap">
            <table className="feat-table perf-frames-table">
              <thead>
                <tr>
                  <th scope="col">{fp.workload}</th>
                  <th scope="col">P50</th>
                  <th scope="col">P95</th>
                  <th scope="col">Max</th>
                  <th scope="col">{fp.budgetCol}</th>
                </tr>
              </thead>
              <tbody>
                {frameRows.map(([name, p50, p95, max]) => {
                  const p95Pct = Math.max(4, Math.min(100, (p95 / FRAME_BUDGET_MS) * 100));
                  return (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      <td>{fmt(p50, 2)} ms</td>
                      <td className="perf-p95-strong">{fmt(p95, 2)} ms</td>
                      <td>{fmt(max, 2)} ms</td>
                      <td className="perf-budget-cell">
                        <div className="perf-budget-bar" aria-hidden="true">
                          <div className="perf-budget-fill" style={{ width: `${p95Pct}%` }} />
                        </div>
                        <span className="perf-budget-pct">{Math.round(p95Pct)}%</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <dl className="perf-strip">
            {fp.strip.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
                <small>{item.detail}</small>
              </div>
            ))}
          </dl>
        </div>

        <p className="feat-note perf-footnote">{b.footnote}</p>
      </div>
    </>
  );
}
