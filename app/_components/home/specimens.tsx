// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState, type ReactNode } from "react";

import type { HomeLang } from "./home-lang";

export type SpecimenId =
  | "chat"
  | "area-chart"
  | "hold-button"
  | "command"
  | "slot-picker"
  | "code-input"
  | "gauge-chart"
  | "timeline"
  | "trace"
  | "table"
  | "slider"
  | "dialog"
  | "undo-toast"
  | "date-picker"
  | "beam"
  | "card";

type SpecimenProps = { lang: HomeLang };

/* ---------- 1. AI Chat & Prompt Input ---------- */
function ChatSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-chat" aria-hidden="true">
      <div className="sp-chat-user">{ar ? "لخّص تغييرات الإصدار 2.4" : "Summarize release 2.4"}</div>
      <div className="sp-chat-reply">
        <span className="sp-chat-avatar">
          <svg
            viewBox="0 0 16 16"
            width="11"
            height="11"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M8 2v12M2 8h12M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
          </svg>
        </span>
        <div className="sp-chat-lines">
          <p className="sp-chat-text">
            {ar
              ? "دعم البحث العربي بدون تشكيل وتحديث تباين التركيز."
              : "Arabic search without diacritics and 3:1 focus marks."}
          </p>
          <div className="sp-chat-chips">
            <span className="sp-pill sp-pill-soft" dir="ltr">
              changelog.md
            </span>
            <span className="sp-pill sp-pill-success" dir="ltr">
              +12
            </span>
          </div>
        </div>
      </div>
      <div className="sp-chat-composer">
        <span className="sp-muted sp-chat-ph">
          {ar ? "اسأل عن الإصدار…" : "Ask about the release…"}
        </span>
        <span className="sp-chat-send">
          <span className="sp-kbd" dir="ltr">
            ⌘↵
          </span>
          <span className="sp-send-btn">↑</span>
        </span>
      </div>
    </div>
  );
}

/* ---------- 2. Area Chart (Interactive range switch) ---------- */
const AREA_DATA = {
  "7": {
    total: "118,400",
    delta: "+4.1%",
    line: "M0,48 C28,44 46,36 74,39 C104,42 132,24 166,26 C198,28 220,18 240,14",
    fill: "M0,48 C28,44 46,36 74,39 C104,42 132,24 166,26 C198,28 220,18 240,14 L240,66 L0,66 Z",
  },
  "30": {
    total: "482,900",
    delta: "+12.4%",
    line: "M0,54 C30,49 52,41 82,34 C112,27 136,33 164,20 C192,9 216,12 240,6",
    fill: "M0,54 C30,49 52,41 82,34 C112,27 136,33 164,20 C192,9 216,12 240,6 L240,66 L0,66 Z",
  },
  "90": {
    total: "1,394,200",
    delta: "+21.8%",
    line: "M0,58 C34,54 58,48 86,44 C118,39 144,28 176,18 C206,10 224,7 240,4",
    fill: "M0,58 C34,54 58,48 86,44 C118,39 144,28 176,18 C206,10 224,7 240,4 L240,66 L0,66 Z",
  },
} as const;

type AreaRange = keyof typeof AREA_DATA;

function AreaChartSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const [range, setRange] = useState<AreaRange>("30");
  const cur = AREA_DATA[range];
  const labels: Record<AreaRange, string> = ar
    ? { "7": "7أ", "30": "30ي", "90": "90ي" }
    : { "7": "7d", "30": "30d", "90": "90d" };

  return (
    <div className="sp-surface sp-chart">
      <div className="sp-chart-head">
        <div>
          <p className="sp-label">{ar ? "الإيرادات" : "Revenue"}</p>
          <p className="sp-kpi" dir="ltr">
            {cur.total} <span className="sp-kpi-unit">{ar ? "ر.س" : "SAR"}</span>
          </p>
        </div>
        <span className="sp-pill sp-pill-success" dir="ltr">
          {cur.delta}
        </span>
      </div>
      <svg
        className="sp-area-svg"
        viewBox="0 0 240 66"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sp-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <path d={cur.fill} fill="url(#sp-area-grad)" />
        <path
          d={cur.line}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <div className="sp-seg sp-interactive" role="group" aria-label={ar ? "المدة" : "Range"}>
        {(["7", "30", "90"] as const).map((key) => (
          <button
            key={key}
            type="button"
            className="sp-seg-btn ok-focus-ring"
            aria-pressed={range === key}
            onClick={() => setRange(key)}
          >
            {labels[key]}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- 3. Guarded Actions: Hold & Slide (Interactive) ---------- */
function HoldButtonSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const [deployed, setDeployed] = useState(false);

  return (
    <div className="sp-surface sp-actions">
      <div className="sp-actions-meta" aria-hidden="true">
        <span className="sp-dot-live" data-done={deployed ? "" : undefined} />
        <span className="sp-label sp-grow">{ar ? "إطلاق الإنتاج 2.4" : "Production 2.4"}</span>
        <span className="sp-pill sp-pill-soft" dir="ltr">
          main
        </span>
      </div>
      <button
        type="button"
        className="sp-hold-btn sp-interactive ok-focus-ring"
        data-done={deployed ? "" : undefined}
        aria-pressed={deployed}
        onClick={() => setDeployed((v) => !v)}
      >
        <span className="sp-hold-fill" aria-hidden="true" />
        <span className="sp-hold-label">
          {deployed
            ? ar
              ? "✓ تم النشر"
              : "✓ Deployed"
            : ar
              ? "اضغط مطولًا للنشر"
              : "Hold to deploy"}
        </span>
      </button>
      <div className="sp-slide-track" aria-hidden="true">
        <span className="sp-slide-thumb">{ar ? "←" : "→"}</span>
        <span className="sp-slide-text">{ar ? "اسحب لتأكيد التحويل" : "Slide to confirm"}</span>
      </div>
    </div>
  );
}

/* ---------- 4. Command Palette ---------- */
function CommandSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const rows = ar
    ? [
        { label: "البحث في المكوّنات", keys: "⌘K", active: true },
        { label: "فاتورة جديدة", keys: "⌘I", active: false },
        { label: "الوضع الداكن", keys: "⇧L", active: false },
      ]
    : [
        { label: "Search components", keys: "⌘K", active: true },
        { label: "New invoice", keys: "⌘I", active: false },
        { label: "Toggle dark mode", keys: "⇧L", active: false },
      ];
  return (
    <div className="sp-float sp-cmd" aria-hidden="true">
      <div className="sp-cmd-input">
        <span className="sp-muted sp-grow">{ar ? "اكتب أمرًا…" : "Type a command…"}</span>
        <span className="sp-kbd" dir="ltr">
          ESC
        </span>
      </div>
      <ul className="sp-cmd-list">
        {rows.map((row) => (
          <li key={row.label} className="sp-cmd-row" data-active={row.active ? "" : undefined}>
            <span className="sp-grow">{row.label}</span>
            <span className="sp-kbd" dir="ltr">
              {row.keys}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- 5. Slot Picker (Interactive time selection) ---------- */
const SLOTS = ["09:00", "10:30", "12:00", "14:30", "16:00", "17:30"] as const;

function SlotPickerSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const [picked, setPicked] = useState<string>("10:30");
  const days = ar
    ? [
        ["أحد", "3"],
        ["اثنين", "4"],
        ["ثلاثاء", "5"],
        ["أربعاء", "6"],
      ]
    : [
        ["Sun", "3"],
        ["Mon", "4"],
        ["Tue", "5"],
        ["Wed", "6"],
      ];

  return (
    <div className="sp-surface sp-slots">
      <div className="sp-days" aria-hidden="true">
        {days.map(([day, num], i) => (
          <span key={num} className="sp-day" data-active={i === 1 ? "" : undefined}>
            <span className="sp-day-name">{day}</span>
            <span className="sp-day-num">{num}</span>
          </span>
        ))}
      </div>
      <div
        className="sp-slot-grid sp-interactive"
        role="group"
        aria-label={ar ? "اختر وقتًا" : "Pick a time"}
      >
        {SLOTS.map((time) => {
          const full = time === "12:00";
          return (
            <button
              key={time}
              type="button"
              disabled={full}
              className="sp-slot-btn ok-focus-ring"
              aria-pressed={picked === time}
              onClick={() => setPicked(time)}
              dir="ltr"
            >
              {time}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 6. Code Input (OTP) ---------- */
function CodeInputSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-otp" aria-hidden="true">
      <span className="sp-otp-shield">
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M8 1.5 13 3.5v4c0 3.3-2.1 5.8-5 7-2.9-1.2-5-3.7-5-7v-4L8 1.5Z" />
          <path d="m5.8 8 1.5 1.5 3-3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p className="sp-title">{ar ? "رمز التحقق" : "Verify code"}</p>
      <div className="sp-otp-row" dir="ltr">
        {["4", "8", "2"].map((d) => (
          <span key={d} className="sp-otp-box">
            {d}
          </span>
        ))}
        <span className="sp-otp-sep" />
        <span className="sp-otp-box" data-active="">
          7
        </span>
        <span className="sp-otp-box sp-otp-empty" />
        <span className="sp-otp-box sp-otp-empty" />
      </div>
    </div>
  );
}

/* ---------- 7. Gauge Chart ---------- */
function GaugeSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-gauge" aria-hidden="true">
      <svg viewBox="0 0 180 102" className="sp-gauge-svg">
        <path
          d="M 22 86 A 68 68 0 0 1 158 86"
          fill="none"
          stroke="var(--ok-fill-2)"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path
          d="M 22 86 A 68 68 0 0 1 142.4 42.7"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <circle
          cx="142.4"
          cy="42.7"
          r="4.5"
          fill="var(--card)"
          stroke="var(--primary)"
          strokeWidth="2.5"
        />
      </svg>
      <div className="sp-gauge-readout">
        <span className="sp-gauge-val" dir="ltr">
          78%
        </span>
        <span className="sp-label">{ar ? "التخزين المستخدم" : "Storage used"}</span>
      </div>
    </div>
  );
}

/* ---------- 8. Timeline ---------- */
function TimelineSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const steps = ar
    ? [
        { title: "البناء والاختبارات", sub: "نجح 4,985 فحصًا", done: true },
        { title: "مراجعة الفريق", sub: "وافقت سارة", done: true },
        { title: "النشر للإنتاج", sub: "قيد الانتظار", done: false },
      ]
    : [
        { title: "Build & tests", sub: "4,985 passed", done: true },
        { title: "Team review", sub: "Approved by Sara", done: true },
        { title: "Production", sub: "Waiting to ship", done: false },
      ];
  return (
    <div className="sp-surface sp-timeline" aria-hidden="true">
      {steps.map((step, i) => (
        <div key={step.title} className="sp-tl-row">
          <div className="sp-tl-rail">
            <span className="sp-tl-dot" data-done={step.done ? "" : undefined}>
              {step.done ? "✓" : ""}
            </span>
            {i < steps.length - 1 ? <span className="sp-tl-line" /> : null}
          </div>
          <div className="sp-tl-body">
            <span className="sp-tl-title">{step.title}</span>
            <span className="sp-label">{step.sub}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- 9. AI Agent Trace & Approval ---------- */
function TraceSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-trace" aria-hidden="true">
      <div className="sp-trace-head">
        <span className="sp-dot-live" />
        <span className="sp-title sp-grow">{ar ? "وكيل الترحيل" : "Migration agent"}</span>
        <span className="sp-pill sp-pill-soft" dir="ltr">
          1.4s
        </span>
      </div>
      <div className="sp-trace-step">
        <span className="sp-kbd" dir="ltr">
          SQL
        </span>
        <span className="sp-muted truncate" dir="ltr">
          ALTER TABLE invoices ADD…
        </span>
      </div>
      <div className="sp-trace-actions">
        <span className="sp-mini-btn sp-mini-primary">{ar ? "اعتماد" : "Approve"}</span>
        <span className="sp-mini-btn sp-mini-ghost">{ar ? "رفض" : "Deny"}</span>
      </div>
    </div>
  );
}

/* ---------- 10. Data Table ---------- */
function TableSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const rows = ar
    ? [
        { id: "INV-204", status: "مدفوعة", ok: true, total: "4,200" },
        { id: "INV-205", status: "قيد المراجعة", ok: false, total: "1,850" },
        { id: "INV-206", status: "مدفوعة", ok: true, total: "9,400" },
      ]
    : [
        { id: "INV-204", status: "Paid", ok: true, total: "$4,200" },
        { id: "INV-205", status: "Pending", ok: false, total: "$1,850" },
        { id: "INV-206", status: "Paid", ok: true, total: "$9,400" },
      ];
  return (
    <div className="sp-surface sp-table" aria-hidden="true">
      {rows.map((row) => (
        <div key={row.id} className="sp-tr">
          <span className="sp-tr-id" dir="ltr">
            {row.id}
          </span>
          <span className={`sp-pill ${row.ok ? "sp-pill-success" : "sp-pill-warn"}`}>
            {row.status}
          </span>
          <span className="sp-grow" />
          <span className="sp-tr-num" dir="ltr">
            {row.total}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------- 11. Switch & Slider (Interactive) ---------- */
function SliderSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const [mentions, setMentions] = useState(true);
  const [sounds, setSounds] = useState(false);

  return (
    <div className="sp-surface sp-prefs">
      <div className="sp-pref-row">
        <span className="sp-pref-label">{ar ? "الإشارات" : "Mentions"}</span>
        <button
          type="button"
          role="switch"
          aria-checked={mentions}
          aria-label={ar ? "الإشارات" : "Mentions"}
          className="sp-switch sp-interactive ok-focus-ring"
          onClick={() => setMentions((v) => !v)}
        >
          <span className="sp-switch-thumb" />
        </button>
      </div>
      <div className="sp-pref-row">
        <span className="sp-pref-label">{ar ? "الأصوات" : "Sounds"}</span>
        <button
          type="button"
          role="switch"
          aria-checked={sounds}
          aria-label={ar ? "الأصوات" : "Sounds"}
          className="sp-switch sp-interactive ok-focus-ring"
          onClick={() => setSounds((v) => !v)}
        >
          <span className="sp-switch-thumb" />
        </button>
      </div>
      <div className="sp-slider-wrap" aria-hidden="true">
        <div className="sp-slider-track">
          <span className="sp-slider-fill" style={{ inlineSize: sounds ? "78%" : "62%" }} />
          <span className="sp-slider-thumb" style={{ insetInlineStart: sounds ? "78%" : "62%" }} />
        </div>
      </div>
    </div>
  );
}

/* ---------- 12. Dialog & Overlay Depth ---------- */
function DialogSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  return (
    <div className="sp-dialog-stage" aria-hidden="true">
      <div className="sp-modal">
        <p className="sp-title">{ar ? "أرشفة مساحة العمل" : "Archive workspace"}</p>
        <p className="sp-label">
          {ar ? "يمكنك استعادتها لاحقًا من الإعدادات." : "You can restore it anytime from settings."}
        </p>
        <div className="sp-modal-foot">
          <span className="sp-mini-btn sp-mini-ghost">{ar ? "إلغاء" : "Cancel"}</span>
          <span className="sp-mini-btn sp-mini-danger">{ar ? "أرشفة" : "Archive"}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- 13. Undo Toast Stack (Interactive) ---------- */
function UndoToastSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const [undone, setUndone] = useState(false);

  return (
    <div className="sp-toast-stack">
      <div className="sp-toast-back" aria-hidden="true" />
      <div className="sp-float sp-toast-front">
        <span className="sp-toast-dot" data-done={undone ? "" : undefined} aria-hidden="true" />
        <div className="sp-toast-copy">
          <span className="sp-tl-title">
            {undone
              ? ar
                ? "تمت الاستعادة"
                : "Message restored"
              : ar
                ? "نُقلت للأرشيف"
                : "Thread archived"}
          </span>
          <span className="sp-label">{ar ? "قبل لحظة" : "Just now"}</span>
        </div>
        <button
          type="button"
          className="sp-mini-btn sp-mini-soft sp-interactive ok-focus-ring ms-auto"
          onClick={() => setUndone((v) => !v)}
        >
          {undone ? (ar ? "أرشفة" : "Archive") : ar ? "تراجع" : "Undo"}
        </button>
      </div>
    </div>
  );
}

/* ---------- 14. Date Picker & Calendar ---------- */
function DatePickerSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  const days = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25];
  return (
    <div className="sp-surface sp-cal" aria-hidden="true">
      <div className="sp-cal-head">
        <span className="sp-title">{ar ? "يناير 2027" : "January 2027"}</span>
        <span className="sp-label" dir="ltr">
          15–19
        </span>
      </div>
      <div className="sp-cal-grid" dir="ltr">
        {days.map((d) => {
          const edge = d === 15 || d === 19;
          const mid = d > 15 && d < 19;
          return (
            <span
              key={d}
              className="sp-cal-day"
              data-edge={edge ? "" : undefined}
              data-mid={mid ? "" : undefined}
            >
              {d}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 15. Beam & Motion Effects (Pure CSS, zero canvas) ---------- */
function BeamSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  return (
    <div className="sp-beam-wrap" aria-hidden="true">
      <div className="sp-beam-ring" />
      <div className="sp-beam-inner">
        <span className="sp-pill sp-pill-soft">{ar ? "حركة خفيفة" : "Motion"}</span>
        <p className="sp-beam-title">{ar ? "شعاع حول الحافة" : "Edge Light Beam"}</p>
        <p className="sp-label">{ar ? "يحترم تقليل الحركة" : "Respects reduced motion"}</p>
      </div>
    </div>
  );
}

/* ---------- 16. Card & Raised Surface ---------- */
function CardSpecimen({ lang }: SpecimenProps) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-card-demo" aria-hidden="true">
      <div className="sp-card-top">
        <span className="sp-card-badge">OK</span>
        <div>
          <p className="sp-title">{ar ? "خطة الفريق" : "Team workspace"}</p>
          <p className="sp-label">{ar ? "١٢ عضوًا نشطًا" : "12 active members"}</p>
        </div>
      </div>
      <div className="sp-card-foot">
        <span className="sp-label">{ar ? "سطح بارز" : "Raised surface"}</span>
        <span className="sp-mini-btn sp-mini-primary ms-auto">{ar ? "إدارة" : "Manage"}</span>
      </div>
    </div>
  );
}

const SPECIMENS: Record<SpecimenId, (props: SpecimenProps) => ReactNode> = {
  chat: ChatSpecimen,
  "area-chart": AreaChartSpecimen,
  "hold-button": HoldButtonSpecimen,
  command: CommandSpecimen,
  "slot-picker": SlotPickerSpecimen,
  "code-input": CodeInputSpecimen,
  "gauge-chart": GaugeSpecimen,
  timeline: TimelineSpecimen,
  trace: TraceSpecimen,
  table: TableSpecimen,
  slider: SliderSpecimen,
  dialog: DialogSpecimen,
  "undo-toast": UndoToastSpecimen,
  "date-picker": DatePickerSpecimen,
  beam: BeamSpecimen,
  card: CardSpecimen,
};

/** Renders a lightweight, theme-reactive miniature UI specimen for a featured component card. */
export function FeaturedSpecimen({ id, lang }: { id: SpecimenId; lang: HomeLang }) {
  const Render = SPECIMENS[id];
  return <Render lang={lang} />;
}
