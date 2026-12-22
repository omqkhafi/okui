// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import type { HomeLang } from "./home-lang";

type Props = { lang: HomeLang };

/* ---------- Overlays ---------- */
function DrawerSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-dialog-stage sp-drawer-stage" aria-hidden="true">
      <div className="sp-drawer-sheet">
        <span className="sp-drawer-grab" />
        <p className="sp-title">{ar ? "تصفية النتائج" : "Filter results"}</p>
        <div className="sp-row-wrap">
          <span className="sp-pill sp-pill-soft">{ar ? "نشط" : "Active"}</span>
          <span className="sp-pill sp-pill-success">{ar ? "مكتمل" : "Done"}</span>
        </div>
      </div>
    </div>
  );
}

function PopoverSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-col-center sp-w-full" aria-hidden="true">
      <span className="sp-mini-btn sp-mini-soft">{ar ? "مشاركة" : "Share"}</span>
      <div className="sp-float sp-pop-card">
        <span className="sp-title">{ar ? "رابط عام" : "Public link"}</span>
        <div className="sp-field-box">
          <span className="sp-muted truncate" dir="ltr">
            ui.omqkhafi.dev/p/4k
          </span>
        </div>
      </div>
    </div>
  );
}

function TooltipSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-col-center" aria-hidden="true">
      <div className="sp-tip-bubble">
        <span>{ar ? "نسخ الرمز" : "Copy token"}</span>
        <span className="sp-tip-kbd" dir="ltr">
          ⌘C
        </span>
      </div>
      <span className="sp-mini-btn sp-mini-soft">{ar ? "نسخ" : "Copy"}</span>
    </div>
  );
}

function FloatSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-float-demo" aria-hidden="true">
      <div className="sp-skel-line sp-w-70" />
      <div className="sp-skel-line sp-w-45" />
      <div className="sp-float-dock">
        <span className="sp-mini-btn sp-mini-primary">+ {ar ? "جديد" : "New"}</span>
      </div>
    </div>
  );
}

/* ---------- Feedback ---------- */
function ToastSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-float sp-toast-front" aria-hidden="true">
      <span className="sp-toast-dot" data-done="" />
      <div className="sp-toast-copy">
        <span className="sp-tl-title">{ar ? "تم حفظ الإعدادات" : "Settings saved"}</span>
        <span className="sp-label">{ar ? "تُطبَّق على كل الصفحات" : "Applied across workspace"}</span>
      </div>
    </div>
  );
}

function AlertSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-stack-xs sp-w-full" aria-hidden="true">
      <div className="sp-alert sp-alert-info">
        <span className="sp-alert-dot" />
        <span className="sp-body-strong">{ar ? "إصدار 2.4 متاح الآن" : "Release 2.4 is live"}</span>
      </div>
      <div className="sp-alert sp-alert-warn">
        <span className="sp-alert-dot" />
        <span className="sp-body-strong">{ar ? "85% من الحصة مستهلكة" : "85% of quota used"}</span>
      </div>
    </div>
  );
}

function SkeletonSpecimen() {
  return (
    <div className="sp-surface sp-stack-sm" aria-hidden="true">
      <div className="sp-row-gap">
        <span className="sp-skel-circle" />
        <div className="sp-stack-2xs sp-grow">
          <span className="sp-skel-line sp-w-70" />
          <span className="sp-skel-line sp-w-45" />
        </div>
      </div>
      <span className="sp-skel-line" />
      <span className="sp-skel-line sp-w-80" />
    </div>
  );
}

function LoaderSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-row-wrap">
        <span className="sp-spinner" />
        <span className="sp-dots-loader">
          <span />
          <span />
          <span />
        </span>
      </div>
      <span className="sp-label">{ar ? "جارٍ تجهيز البيانات…" : "Preparing workspace…"}</span>
    </div>
  );
}

function EmptyStateSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <span className="sp-empty-ico">○</span>
      <span className="sp-title">{ar ? "لا توجد فواتير بعد" : "No invoices yet"}</span>
      <span className="sp-mini-btn sp-mini-primary">{ar ? "إنشاء فاتورة" : "Create invoice"}</span>
    </div>
  );
}

function AnnouncementSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-announce" aria-hidden="true">
      <span className="sp-pill sp-pill-primary">{ar ? "جديد" : "New"}</span>
      <span className="sp-body-strong sp-grow truncate">
        {ar ? "1,888 أيقونة جاهزة للتثبيت" : "1,888 icons now in registry"}
      </span>
      <span className="sp-muted">{ar ? "←" : "→"}</span>
    </div>
  );
}

/* ---------- Data & Display ---------- */
function BadgeSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-row-wrap">
        <span className="sp-pill sp-pill-soft">{ar ? "محايد" : "Neutral"}</span>
        <span className="sp-pill sp-pill-info">{ar ? "معلومة" : "Info"}</span>
        <span className="sp-pill sp-pill-success">{ar ? "مكتمل" : "Active"}</span>
      </div>
      <div className="sp-row-wrap">
        <span className="sp-pill sp-pill-warn">{ar ? "قيد المراجعة" : "Pending"}</span>
        <span className="sp-pill sp-pill-danger">{ar ? "حرج" : "Failed"}</span>
      </div>
    </div>
  );
}

function AvatarSpecimen() {
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-av-stack" dir="ltr">
        <span className="sp-av sp-av-1">SA</span>
        <span className="sp-av sp-av-2">OM</span>
        <span className="sp-av sp-av-3">LK</span>
        <span className="sp-av sp-av-more">+4</span>
      </div>
    </div>
  );
}

function IconSpecimen() {
  return (
    <div className="sp-surface sp-icon-grid" aria-hidden="true">
      {[
        "M3 8h10M8 3v10",
        "M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z",
        "M3 12l4-4 3 3 4-6",
        "M4 4h8v8H4Z",
        "M8 2l5 3v6l-5 3-5-3V5Z",
        "M3 5h10M3 8h7M3 11h10",
        "M5 8l2 2 4-4",
        "M8 3v4l3 2",
      ].map((d) => (
        <span key={d} className="sp-icon-cell">
          <svg
            viewBox="0 0 16 16"
            width="13"
            height="13"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={d} />
          </svg>
        </span>
      ))}
    </div>
  );
}

function CodeSpecimen() {
  return (
    <div className="sp-surface sp-code" dir="ltr" aria-hidden="true">
      <div className="sp-code-line">
        <span className="sp-code-ln">1</span>
        <span className="sp-code-kw">import</span> {"{ Button }"}
      </div>
      <div className="sp-code-line">
        <span className="sp-code-ln">2</span>
        <span className="sp-muted">from</span>{" "}
        <span className="sp-code-str">&quot;@/components/okui&quot;</span>
      </div>
      <div className="sp-code-line">
        <span className="sp-code-ln">3</span>
        {"<Button variant="}
        <span className="sp-code-str">&quot;soft&quot;</span>
        {" />"}
      </div>
    </div>
  );
}

function KbdSpecimen() {
  return (
    <div className="sp-surface sp-col-center" dir="ltr" aria-hidden="true">
      <div className="sp-row-wrap">
        <span className="sp-kbd-lg">⌘</span>
        <span className="sp-kbd-lg">K</span>
      </div>
      <div className="sp-row-wrap">
        <span className="sp-kbd">⇧</span>
        <span className="sp-kbd">⌘</span>
        <span className="sp-kbd">P</span>
        <span className="sp-muted">·</span>
        <span className="sp-kbd">Esc</span>
      </div>
    </div>
  );
}

function WaterfallSpecimen() {
  const spans = [
    { name: "DNS", start: 4, width: 18, tone: "info" },
    { name: "TLS", start: 20, width: 22, tone: "warn" },
    { name: "TTFB", start: 40, width: 34, tone: "primary" },
    { name: "JSON", start: 72, width: 24, tone: "success" },
  ] as const;
  return (
    <div className="sp-surface sp-stack-xs" dir="ltr" aria-hidden="true">
      {spans.map((s) => (
        <div key={s.name} className="sp-wf-row">
          <span className="sp-wf-label">{s.name}</span>
          <div className="sp-wf-track">
            <span
              className={`sp-wf-bar sp-tone-${s.tone}`}
              style={{ insetInlineStart: `${s.start}%`, inlineSize: `${s.width}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function MeterSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-sm" aria-hidden="true">
      <div className="sp-stack-2xs">
        <div className="sp-row-between">
          <span className="sp-label">{ar ? "الذاكرة" : "Memory"}</span>
          <span className="sp-body-strong" dir="ltr">
            64%
          </span>
        </div>
        <div className="sp-meter-track">
          <span className="sp-meter-fill sp-tone-primary" style={{ inlineSize: "64%" }} />
        </div>
      </div>
      <div className="sp-stack-2xs">
        <div className="sp-row-between">
          <span className="sp-label">{ar ? "الحصة" : "API quota"}</span>
          <span className="sp-body-strong" dir="ltr">
            91%
          </span>
        </div>
        <div className="sp-meter-track">
          <span className="sp-meter-fill sp-tone-warn" style={{ inlineSize: "91%" }} />
        </div>
      </div>
    </div>
  );
}

function CountdownSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const units = ar
    ? [
        ["02", "ي"],
        ["14", "س"],
        ["38", "د"],
        ["09", "ث"],
      ]
    : [
        ["02", "d"],
        ["14", "h"],
        ["38", "m"],
        ["09", "s"],
      ];
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-cd-row" dir="ltr">
        {units.map(([n, u]) => (
          <div key={u} className="sp-cd-cell">
            <span className="sp-cd-num">{n}</span>
            <span className="sp-cd-unit">{u}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Effects ---------- */
function MarqueeSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const r1 = ar ? ["سمات مسطّحة", "دعم RTL", "تباين 4.5:1"] : ["Flat tokens", "Full RTL", "UI SDK"];
  const r2 = ar
    ? ["1,888 أيقونة", "بدون تبعيات", "شيفرة تملكها"]
    : ["1,888 icons", "Zero lock-in", "Tailwind v4"];
  return (
    <div className="sp-surface sp-marquee" aria-hidden="true">
      <div className="sp-marquee-row">
        {r1.map((t) => (
          <span key={t} className="sp-pill sp-pill-soft">
            {t}
          </span>
        ))}
      </div>
      <div className="sp-marquee-row sp-marquee-shift">
        {r2.map((t) => (
          <span key={t} className="sp-pill sp-pill-soft">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function WaveSpecimen() {
  const heights = [26, 52, 82, 46, 94, 64, 38, 76, 58, 32, 68, 42];
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-wave-bars" dir="ltr">
        {heights.map((h, i) => (
          <span key={i} className="sp-wave-bar" style={{ blockSize: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

/** Miniature specimens for overlays, feedback, data display, and effect components. */
export const SURFACE_SPECIMENS: Record<string, (props: Props) => ReactNode> = {
  drawer: DrawerSpecimen,
  popover: PopoverSpecimen,
  tooltip: TooltipSpecimen,
  float: FloatSpecimen,
  toast: ToastSpecimen,
  alert: AlertSpecimen,
  skeleton: SkeletonSpecimen,
  loader: LoaderSpecimen,
  "empty-state": EmptyStateSpecimen,
  "announcement-bar": AnnouncementSpecimen,
  badge: BadgeSpecimen,
  avatar: AvatarSpecimen,
  icon: IconSpecimen,
  code: CodeSpecimen,
  kbd: KbdSpecimen,
  waterfall: WaterfallSpecimen,
  meter: MeterSpecimen,
  countdown: CountdownSpecimen,
  marquee: MarqueeSpecimen,
  wave: WaveSpecimen,
};
