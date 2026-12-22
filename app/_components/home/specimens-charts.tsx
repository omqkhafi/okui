// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import type { HomeLang } from "./home-lang";

type Props = { lang: HomeLang };

function LineChartSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-chart-mini" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-label">{ar ? "الزيارات" : "Sessions"}</span>
        <span className="sp-pill sp-pill-success" dir="ltr">
          +18%
        </span>
      </div>
      <svg viewBox="0 0 200 68" className="sp-svg-chart">
        <path
          d="M4 54 L42 42 L80 46 L118 24 L156 30 L196 10"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4 60 L42 52 L80 56 L118 44 L156 48 L196 34"
          fill="none"
          stroke="var(--muted-foreground)"
          strokeWidth="1.6"
          strokeDasharray="3 3"
          opacity="0.65"
        />
      </svg>
    </div>
  );
}

function BarChartSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const bars = [42, 68, 54, 92, 74, 84, 62];
  return (
    <div className="sp-surface sp-chart-mini" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-label">{ar ? "المبيعات" : "Weekly sales"}</span>
        <span className="sp-body-strong" dir="ltr">
          48.2k
        </span>
      </div>
      <div className="sp-bars" dir="ltr">
        {bars.map((h, i) => (
          <span
            key={i}
            className="sp-bar"
            data-active={i === 3 ? "" : undefined}
            style={{ blockSize: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function PieChartSpecimen() {
  return (
    <div className="sp-surface sp-row-center" aria-hidden="true">
      <svg viewBox="0 0 80 80" width="68" height="68">
        <circle cx="40" cy="40" r="34" fill="var(--ok-fill-2)" />
        <path d="M40 40 L40 6 A34 34 0 0 1 73 46 Z" fill="var(--primary)" />
        <path d="M40 40 L73 46 A34 34 0 0 1 28 72 Z" fill="var(--success)" opacity="0.85" />
        <path d="M40 40 L28 72 A34 34 0 0 1 9 26 Z" fill="var(--info)" opacity="0.7" />
      </svg>
      <div className="sp-stack-2xs" dir="ltr">
        <span className="sp-legend-row">
          <i className="sp-leg-dot sp-tone-primary" /> 44%
        </span>
        <span className="sp-legend-row">
          <i className="sp-leg-dot sp-tone-success" /> 28%
        </span>
        <span className="sp-legend-row">
          <i className="sp-leg-dot sp-tone-info" /> 19%
        </span>
      </div>
    </div>
  );
}

function RingChartSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-ring-wrap">
        <svg viewBox="0 0 80 80" width="70" height="70">
          <circle cx="40" cy="40" r="30" fill="none" stroke="var(--ok-fill-2)" strokeWidth="9" />
          <circle
            cx="40"
            cy="40"
            r="30"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray="124 188"
            transform="rotate(-90 40 40)"
          />
        </svg>
        <span className="sp-ring-val" dir="ltr">
          66%
        </span>
      </div>
      <span className="sp-label">{ar ? "هدف الربع" : "Quarter goal"}</span>
    </div>
  );
}

function RadialChartSpecimen() {
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <svg viewBox="0 0 88 88" width="74" height="74">
        {[
          { r: 34, dash: "152 214", color: "var(--primary)" },
          { r: 25, dash: "110 158", color: "var(--success)" },
          { r: 16, dash: "62 100", color: "var(--info)" },
        ].map((ring) => (
          <g key={ring.r}>
            <circle
              cx="44"
              cy="44"
              r={ring.r}
              fill="none"
              stroke="var(--ok-fill-2)"
              strokeWidth="5.5"
            />
            <circle
              cx="44"
              cy="44"
              r={ring.r}
              fill="none"
              stroke={ring.color}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray={ring.dash}
              transform="rotate(-90 44 44)"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function RadarChartSpecimen() {
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <svg viewBox="0 0 100 90" width="84" height="76">
        {[34, 22, 11].map((r) => (
          <polygon
            key={r}
            points={`50,${45 - r} ${50 + r * 0.95},${45 - r * 0.31} ${50 + r * 0.59},${45 + r * 0.81} ${50 - r * 0.59},${45 + r * 0.81} ${50 - r * 0.95},${45 - r * 0.31}`}
            fill="none"
            stroke="var(--ok-fill-3)"
            strokeWidth="1"
          />
        ))}
        <polygon
          points="50,14 78,36 66,68 35,62 24,35"
          fill="var(--primary)"
          fillOpacity="0.22"
          stroke="var(--primary)"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
}

function FunnelChartSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const rows = [
    { label: ar ? "زيارة" : "Visit", pct: 100 },
    { label: ar ? "تسجيل" : "Signup", pct: 72 },
    { label: ar ? "تجربة" : "Active", pct: 48 },
    { label: ar ? "اشتراك" : "Paid", pct: 28 },
  ];
  return (
    <div className="sp-surface sp-stack-2xs" aria-hidden="true">
      {rows.map((r, i) => (
        <div key={r.label} className="sp-funnel-row">
          <span className="sp-funnel-label">{r.label}</span>
          <div className="sp-funnel-track">
            <span
              className="sp-funnel-bar"
              style={{ inlineSize: `${r.pct}%`, opacity: 1 - i * 0.16 }}
            />
          </div>
          <span className="sp-funnel-val" dir="ltr">
            {r.pct}%
          </span>
        </div>
      ))}
    </div>
  );
}

function SankeyChartSpecimen() {
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <svg viewBox="0 0 180 78" className="sp-svg-chart">
        <rect x="4" y="8" width="8" height="36" rx="2" fill="var(--primary)" />
        <rect x="4" y="48" width="8" height="22" rx="2" fill="var(--info)" />
        <rect x="86" y="10" width="8" height="26" rx="2" fill="var(--primary)" opacity="0.8" />
        <rect x="86" y="42" width="8" height="28" rx="2" fill="var(--success)" />
        <rect x="168" y="8" width="8" height="32" rx="2" fill="var(--success)" />
        <rect x="168" y="46" width="8" height="24" rx="2" fill="var(--warning)" />
        <path
          d="M12 20 C48 20 50 22 86 22"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="12"
          opacity="0.22"
        />
        <path
          d="M12 36 C48 36 50 52 86 52"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="8"
          opacity="0.16"
        />
        <path
          d="M12 58 C48 58 50 62 86 62"
          fill="none"
          stroke="var(--info)"
          strokeWidth="10"
          opacity="0.24"
        />
        <path
          d="M94 22 C130 22 132 22 168 22"
          fill="none"
          stroke="var(--success)"
          strokeWidth="14"
          opacity="0.25"
        />
        <path
          d="M94 56 C130 56 132 58 168 58"
          fill="none"
          stroke="var(--warning)"
          strokeWidth="12"
          opacity="0.26"
        />
      </svg>
    </div>
  );
}

function HeatmapChartSpecimen() {
  const levels = [
    1, 3, 2, 4, 2, 1, 0, 2, 4, 3, 2, 3, 4, 1, 0, 2, 4, 4, 3, 2, 1, 1, 2, 3, 2, 4, 3, 2,
  ];
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-heat-grid" dir="ltr">
        {levels.map((lvl, i) => (
          <span key={i} className="sp-heat-cell" data-lvl={lvl} />
        ))}
      </div>
    </div>
  );
}

function MatrixChartSpecimen() {
  const vals = [92, 41, 18, 64, 38, 88, 52, 24, 22, 55, 95, 48, 70, 30, 44, 86];
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-matrix-grid" dir="ltr">
        {vals.map((v, i) => (
          <span
            key={i}
            className="sp-matrix-cell"
            data-lvl={v > 80 ? 4 : v > 50 ? 3 : v > 30 ? 2 : 1}
          >
            {v}
          </span>
        ))}
      </div>
    </div>
  );
}

function SunburstChartSpecimen() {
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <svg viewBox="0 0 88 88" width="76" height="76">
        <circle
          cx="44"
          cy="44"
          r="20"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="10"
          strokeDasharray="68 126"
          transform="rotate(-90 44 44)"
        />
        <circle
          cx="44"
          cy="44"
          r="20"
          fill="none"
          stroke="var(--success)"
          strokeWidth="10"
          strokeDasharray="42 126"
          transform="rotate(106 44 44)"
        />
        <circle
          cx="44"
          cy="44"
          r="32"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="8"
          opacity="0.45"
          strokeDasharray="96 202"
          transform="rotate(-90 44 44)"
        />
        <circle
          cx="44"
          cy="44"
          r="32"
          fill="none"
          stroke="var(--info)"
          strokeWidth="8"
          opacity="0.55"
          strokeDasharray="58 202"
          transform="rotate(92 44 44)"
        />
        <circle
          cx="44"
          cy="44"
          r="32"
          fill="none"
          stroke="var(--warning)"
          strokeWidth="8"
          opacity="0.55"
          strokeDasharray="34 202"
          transform="rotate(202 44 44)"
        />
      </svg>
    </div>
  );
}

function ChoroplethChartSpecimen() {
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <svg viewBox="0 0 180 76" className="sp-svg-chart">
        <path d="M18 18 L58 10 L70 36 L34 46 Z" fill="var(--primary)" opacity="0.88" />
        <path d="M60 12 L106 14 L112 42 L72 38 Z" fill="var(--primary)" opacity="0.52" />
        <path d="M108 16 L154 12 L162 40 L114 42 Z" fill="var(--primary)" opacity="0.28" />
        <path d="M36 48 L72 40 L84 66 L44 64 Z" fill="var(--primary)" opacity="0.38" />
        <path d="M74 40 L114 44 L124 68 L86 66 Z" fill="var(--primary)" opacity="0.72" />
        <path d="M116 44 L160 42 L152 66 L126 66 Z" fill="var(--primary)" opacity="0.18" />
      </svg>
    </div>
  );
}

function GanttChartSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const rows = [
    { name: ar ? "التصميم" : "Design", start: 6, width: 38, tone: "primary" },
    { name: ar ? "البناء" : "Build", start: 34, width: 42, tone: "info" },
    { name: ar ? "الإطلاق" : "Ship", start: 66, width: 28, tone: "success" },
  ] as const;
  return (
    <div className="sp-surface sp-stack-xs sp-gantt" aria-hidden="true">
      <span className="sp-gantt-now" />
      {rows.map((r) => (
        <div key={r.name} className="sp-wf-row">
          <span className="sp-wf-label">{r.name}</span>
          <div className="sp-wf-track">
            <span
              className={`sp-wf-bar sp-tone-${r.tone}`}
              style={{ insetInlineStart: `${r.start}%`, inlineSize: `${r.width}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Miniature specimens for all remaining chart components. */
export const CHART_SPECIMENS: Record<string, (props: Props) => ReactNode> = {
  "line-chart": LineChartSpecimen,
  "bar-chart": BarChartSpecimen,
  "pie-chart": PieChartSpecimen,
  "ring-chart": RingChartSpecimen,
  "radial-chart": RadialChartSpecimen,
  "radar-chart": RadarChartSpecimen,
  "funnel-chart": FunnelChartSpecimen,
  "sankey-chart": SankeyChartSpecimen,
  "heatmap-chart": HeatmapChartSpecimen,
  "matrix-chart": MatrixChartSpecimen,
  "sunburst-chart": SunburstChartSpecimen,
  "choropleth-chart": ChoroplethChartSpecimen,
  "gantt-chart": GanttChartSpecimen,
};
