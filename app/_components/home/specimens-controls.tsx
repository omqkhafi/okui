// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import type { HomeLang } from "./home-lang";

type Props = { lang: HomeLang };

/* ---------- Actions ---------- */
function ButtonSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-row-wrap">
        <span className="sp-mini-btn sp-mini-primary">{ar ? "حفظ" : "Save"}</span>
        <span className="sp-mini-btn sp-mini-soft">{ar ? "معاينة" : "Preview"}</span>
        <span className="sp-mini-btn sp-mini-ghost">{ar ? "إلغاء" : "Cancel"}</span>
      </div>
      <div className="sp-row-wrap">
        <span className="sp-mini-btn sp-mini-danger">{ar ? "حذف" : "Delete"}</span>
        <span className="sp-mini-btn sp-mini-primary sp-btn-loading">
          <span className="sp-spin-dot" />
          {ar ? "جارٍ الحفظ" : "Saving"}
        </span>
      </div>
    </div>
  );
}

/* ---------- Forms & Inputs ---------- */
function InputSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-sm" aria-hidden="true">
      <span className="sp-label">{ar ? "البريد الإلكتروني" : "Work email"}</span>
      <div className="sp-field-box sp-field-focus">
        <span className="sp-field-val" dir="ltr">
          sara@omqkhafi.dev
        </span>
        <span className="sp-caret" />
      </div>
      <div className="sp-field-box">
        <span className="sp-muted">{ar ? "ابحث في المشروع…" : "Search workspace…"}</span>
      </div>
    </div>
  );
}

function TextareaSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-sm" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-label">{ar ? "ملاحظات الإصدار" : "Release notes"}</span>
        <span className="sp-label" dir="ltr">
          84 / 240
        </span>
      </div>
      <div className="sp-textarea-box">
        <p className="sp-body-sm">
          {ar
            ? "دعم تلقائي للتوسّع مع النص ومحاذاة تتبع لغة الكتابة في كل سطر."
            : "Auto-grows with content and aligns direction to the typed script."}
        </p>
      </div>
    </div>
  );
}

function SelectSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const opts = ar
    ? [
        { t: "الرياض (UTC+3)", active: true },
        { t: "لندن (UTC+0)", active: false },
        { t: "طوكيو (UTC+9)", active: false },
      ]
    : [
        { t: "Riyadh (UTC+3)", active: true },
        { t: "London (UTC+0)", active: false },
        { t: "Tokyo (UTC+9)", active: false },
      ];
  const activeLabel = ar ? "الرياض (UTC+3)" : "Riyadh (UTC+3)";
  return (
    <div className="sp-stack-xs sp-w-full" aria-hidden="true">
      <div className="sp-surface sp-select-trig">
        <span className="sp-body-strong">{activeLabel}</span>
        <span className="sp-muted">⌄</span>
      </div>
      <div className="sp-float sp-select-list">
        {opts.map((o) => (
          <div key={o.t} className="sp-select-opt" data-active={o.active ? "" : undefined}>
            <span className="sp-grow">{o.t}</span>
            {o.active ? <span>✓</span> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function InlineEditSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-sm" aria-hidden="true">
      <span className="sp-label">{ar ? "انقر للتعديل في مكانه" : "Click to edit in place"}</span>
      <div className="sp-inline-row">
        <span className="sp-inline-input">
          {ar ? "لوحة الإيرادات 2027" : "Q4 Revenue Board"}
          <span className="sp-caret" />
        </span>
        <span className="sp-icon-pill sp-mini-primary">✓</span>
        <span className="sp-icon-pill sp-mini-soft">×</span>
      </div>
    </div>
  );
}

function RichTextSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-rte" aria-hidden="true">
      <div className="sp-rte-bar" dir="ltr">
        <span className="sp-rte-btn" data-active="">
          B
        </span>
        <span className="sp-rte-btn">
          <em>I</em>
        </span>
        <span className="sp-rte-btn">H2</span>
        <span className="sp-rte-btn">≡</span>
        <span className="sp-rte-btn">{"</>"}</span>
      </div>
      <div className="sp-rte-body">
        <p className="sp-title">{ar ? "دليل التصميم" : "Design brief"}</p>
        <p className="sp-label">
          {ar
            ? "سطوح مسطّحة وتباين واضح مع تحرير منسّق فوري."
            : "Flat surfaces, crisp contrast, and structured rich text."}
        </p>
      </div>
    </div>
  );
}

function FieldSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-title">{ar ? "النطاق المخصّص" : "Custom domain"}</span>
        <span className="sp-pill sp-pill-danger">{ar ? "مطلوب" : "Required"}</span>
      </div>
      <div className="sp-field-box sp-field-invalid">
        <span className="sp-field-val" dir="ltr">
          http://invalid
        </span>
      </div>
      <span className="sp-err-text">
        {ar ? "أدخل نطاقًا يبدأ بـ https://" : "Enter a valid https:// hostname"}
      </span>
    </div>
  );
}

function LabelSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-sm" aria-hidden="true">
      <div className="sp-stack-2xs">
        <span className="sp-title">
          {ar ? "اسم المشروع" : "Project name"} <span className="sp-err-text">*</span>
        </span>
        <span className="sp-label">
          {ar ? "يظهر في الفواتير وروابط الدعوة." : "Shown on invoices and invite links."}
        </span>
      </div>
      <div className="sp-field-box">
        <span className="sp-field-val">{ar ? "منصّة عمق" : "Omq Studio"}</span>
      </div>
    </div>
  );
}

function CheckboxSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const rows = ar
    ? [
        { t: "التنبيهات الفورية", s: "checked" },
        { t: "الملخص الأسبوعي", s: "mixed" },
        { t: "رسائل التسويق", s: "off" },
      ]
    : [
        { t: "Instant alerts", s: "checked" },
        { t: "Weekly digest", s: "mixed" },
        { t: "Product updates", s: "off" },
      ];
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      {rows.map((r) => (
        <div key={r.t} className="sp-check-row">
          <span className="sp-check-box" data-state={r.s}>
            {r.s === "checked" ? "✓" : r.s === "mixed" ? "−" : ""}
          </span>
          <span className="sp-body-sm">{r.t}</span>
        </div>
      ))}
    </div>
  );
}

function RadioSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const rows = ar
    ? [
        { t: "فوري", on: true },
        { t: "يومي", on: false },
        { t: "أسبوعي", on: false },
      ]
    : [
        { t: "Real-time", on: true },
        { t: "Daily digest", on: false },
        { t: "Weekly summary", on: false },
      ];
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      {rows.map((r) => (
        <div key={r.t} className="sp-check-row">
          <span className="sp-radio-dot" data-on={r.on ? "" : undefined}>
            {r.on ? <span className="sp-radio-inner" /> : null}
          </span>
          <span className={r.on ? "sp-body-strong" : "sp-body-sm"}>{r.t}</span>
        </div>
      ))}
    </div>
  );
}

function SwitchSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const rows = ar
    ? [
        { t: "الحفظ التلقائي", on: true },
        { t: "الوضع الداكن", on: true },
        { t: "الوصول التجريبي", on: false },
      ]
    : [
        { t: "Auto-save", on: true },
        { t: "Dark mode", on: true },
        { t: "Beta access", on: false },
      ];
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      {rows.map((r) => (
        <div key={r.t} className="sp-pref-row">
          <span className="sp-pref-label">{r.t}</span>
          <span className="sp-switch" aria-checked={r.on} role="presentation">
            <span className="sp-switch-thumb" />
          </span>
        </div>
      ))}
    </div>
  );
}

function SegmentedSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const items = ar ? ["يومي", "أسبوعي", "شهري"] : ["Day", "Week", "Month"];
  const modes = ar ? ["فاتح", "تلقائي", "داكن"] : ["Light", "Auto", "Dark"];
  return (
    <div className="sp-surface sp-stack-sm" aria-hidden="true">
      <div className="sp-seg">
        {items.map((label, i) => (
          <span key={label} className="sp-seg-btn" aria-pressed={i === 1}>
            {label}
          </span>
        ))}
      </div>
      <div className="sp-seg">
        {modes.map((label, i) => (
          <span key={label} className="sp-seg-btn" aria-pressed={i === 0}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function RatingSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-stars" dir="ltr">
        {[1, 2, 3, 4, 5].map((n) => (
          <svg key={n} viewBox="0 0 16 16" width="16" height="16">
            <path
              d="M8 1.5 10 5.6l4.5.7-3.2 3.1.8 4.5L8 11.8 3.9 13.9l.8-4.5-3.2-3.1L6 5.6Z"
              fill={n <= 4 ? "var(--warning)" : "var(--ok-fill-2)"}
            />
          </svg>
        ))}
      </div>
      <div className="sp-row-wrap">
        <span className="sp-title" dir="ltr">
          4.8
        </span>
        <span className="sp-label">{ar ? "من 320 تقييمًا" : "from 320 reviews"}</span>
      </div>
    </div>
  );
}

/* ---------- Pickers & Media ---------- */
function CalendarSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  return (
    <div className="sp-surface sp-cal" aria-hidden="true">
      <div className="sp-cal-head">
        <span className="sp-title">{ar ? "مارس 2027" : "March 2027"}</span>
        <span className="sp-label" dir="ltr">
          ‹ ›
        </span>
      </div>
      <div className="sp-cal-grid" dir="ltr">
        {nums.map((d) => (
          <span
            key={d}
            className="sp-cal-day"
            data-edge={d === 9 ? "" : undefined}
            data-mid={d === 4 ? "" : undefined}
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}

function ColorPickerSpecimen() {
  return (
    <div className="sp-surface sp-color" aria-hidden="true">
      <div className="sp-color-area">
        <span className="sp-color-knob" />
      </div>
      <div className="sp-color-hue">
        <span className="sp-color-hue-knob" />
      </div>
      <div className="sp-row-between" dir="ltr">
        <span className="sp-color-chip" />
        <span className="sp-kbd">#3B82F6</span>
        <span className="sp-label">100%</span>
      </div>
    </div>
  );
}

function FileDropzoneSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-dropzone" aria-hidden="true">
      <div className="sp-drop-inner">
        <span className="sp-drop-ico">↑</span>
        <span className="sp-title">{ar ? "أسقط الملفات هنا" : "Drop files here"}</span>
        <span className="sp-label" dir="ltr">
          PDF · PNG · 10 MB
        </span>
      </div>
    </div>
  );
}

function ImageCropperSpecimen() {
  return (
    <div className="sp-surface sp-crop" aria-hidden="true">
      <div className="sp-crop-bg">
        <div className="sp-crop-box">
          <span className="sp-crop-grid-v" />
          <span className="sp-crop-grid-h" />
        </div>
      </div>
      <div className="sp-row-between" dir="ltr">
        <span className="sp-pill sp-pill-soft">16:9</span>
        <span className="sp-label">1.2×</span>
      </div>
    </div>
  );
}

function SignaturePadSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-sig" aria-hidden="true">
      <svg viewBox="0 0 180 54" className="sp-sig-svg">
        <path
          d="M16 40 C26 12 38 10 42 36 C46 46 58 20 68 24 C78 28 74 42 88 38 C102 34 114 18 124 30 C132 39 148 34 164 32"
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="sp-sig-foot">
        <span className="sp-label">{ar ? "التوقيع" : "Signature"}</span>
        <span className="sp-pill sp-pill-soft">{ar ? "مسح" : "Clear"}</span>
      </div>
    </div>
  );
}

/* ---------- Navigation ---------- */
function MenuSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-float sp-menu" aria-hidden="true">
      <div className="sp-cmd-row" data-active="">
        <span className="sp-grow">{ar ? "تعديل الملف" : "Edit item"}</span>
        <span className="sp-kbd" dir="ltr">
          ⌘E
        </span>
      </div>
      <div className="sp-cmd-row">
        <span className="sp-grow">{ar ? "نسخ الرابط" : "Copy link"}</span>
        <span className="sp-kbd" dir="ltr">
          ⌘C
        </span>
      </div>
      <div className="sp-hairline" />
      <div className="sp-cmd-row sp-err-text">
        <span className="sp-grow">{ar ? "حذف" : "Delete"}</span>
        <span className="sp-kbd" dir="ltr">
          ⌫
        </span>
      </div>
    </div>
  );
}

function BreadcrumbSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const parts = ar ? ["التوثيق", "المكوّنات", "الزر"] : ["Docs", "Components", "Button"];
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-crumb-row">
        {parts.map((part, i) => (
          <span key={part} className="sp-crumb-item">
            {i > 0 ? <span className="sp-muted">/</span> : null}
            <span className={i === parts.length - 1 ? "sp-title" : "sp-muted"}>{part}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function PaginationSpecimen() {
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-page-row" dir="ltr">
        <span className="sp-page-btn">‹</span>
        <span className="sp-page-btn">1</span>
        <span className="sp-page-btn" data-active="">
          2
        </span>
        <span className="sp-page-btn">3</span>
        <span className="sp-page-btn sp-muted">…</span>
        <span className="sp-page-btn">12</span>
        <span className="sp-page-btn">›</span>
      </div>
    </div>
  );
}

function TreeSpecimen() {
  return (
    <div className="sp-surface sp-tree" dir="ltr" aria-hidden="true">
      <div className="sp-tree-row">
        <span className="sp-muted">▾</span>
        <span className="sp-body-strong">components/</span>
      </div>
      <div className="sp-tree-row sp-tree-in1">
        <span className="sp-muted">▾</span>
        <span className="sp-body-strong">okui/</span>
      </div>
      <div className="sp-tree-row sp-tree-in2 sp-tree-active">
        <span>button.tsx</span>
      </div>
      <div className="sp-tree-row sp-tree-in2">
        <span className="sp-muted">dialog.tsx</span>
      </div>
    </div>
  );
}

/* ---------- Layout ---------- */
function AccordionSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-acc" aria-hidden="true">
      <div className="sp-acc-head">
        <span className="sp-body-strong">{ar ? "التثبيت السريع" : "Quick install"}</span>
        <span className="sp-muted">⌃</span>
      </div>
      <p className="sp-acc-body">
        {ar
          ? "تُنسخ الشيفرة مباشرة في مجلد مشروعك بدون حزمة مغلقة."
          : "Source copies straight into your repo with zero lock-in."}
      </p>
      <div className="sp-hairline" />
      <div className="sp-acc-head">
        <span className="sp-muted">{ar ? "تخصيص السمات" : "Theme tokens"}</span>
        <span className="sp-muted">⌄</span>
      </div>
    </div>
  );
}

function CollapsibleSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-title">{ar ? "3 ملفات معدّلة" : "3 changed files"}</span>
        <span className="sp-pill sp-pill-soft">⌃</span>
      </div>
      <div className="sp-coll-item" dir="ltr">
        foundation.css
      </div>
      <div className="sp-coll-item" dir="ltr">
        button.tsx
      </div>
    </div>
  );
}

function CarouselSpecimen() {
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-car-track">
        <span className="sp-car-slide" />
        <span className="sp-car-slide sp-car-active" />
        <span className="sp-car-slide" />
      </div>
      <div className="sp-car-dots">
        <span className="sp-car-dot" />
        <span className="sp-car-dot sp-car-dot-on" />
        <span className="sp-car-dot" />
      </div>
    </div>
  );
}

function ResizableSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-resiz" aria-hidden="true">
      <div className="sp-resiz-pane sp-resiz-a">
        <span className="sp-label">{ar ? "الشريط" : "Sidebar"}</span>
      </div>
      <div className="sp-resiz-bar">
        <span className="sp-resiz-grip" />
      </div>
      <div className="sp-resiz-pane sp-resiz-b">
        <span className="sp-title">{ar ? "المحتوى" : "Canvas"}</span>
      </div>
    </div>
  );
}

function ScrollAreaSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const rows = ar
    ? ["تحديث 2.4.0", "تحديث 2.3.2", "تحديث 2.3.0"]
    : ["Release 2.4.0", "Release 2.3.2", "Release 2.3.0"];
  return (
    <div className="sp-surface sp-scroll" aria-hidden="true">
      <div className="sp-scroll-list">
        {rows.map((r, i) => (
          <div key={r} className="sp-scroll-row" style={{ opacity: 1 - i * 0.18 }}>
            {r}
          </div>
        ))}
      </div>
      <div className="sp-scroll-rail">
        <span className="sp-scroll-thumb" />
      </div>
    </div>
  );
}

function SeparatorSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-sm" aria-hidden="true">
      <div className="sp-sep-row">
        <span className="sp-sep-line" />
        <span className="sp-label">{ar ? "أو تابع عبر" : "or continue"}</span>
        <span className="sp-sep-line" />
      </div>
      <div className="sp-sep-pills">
        <span className="sp-body-sm">{ar ? "التوثيق" : "Docs"}</span>
        <span className="sp-sep-v" />
        <span className="sp-body-sm">{ar ? "الأيقونات" : "Icons"}</span>
        <span className="sp-sep-v" />
        <span className="sp-body-sm">{ar ? "الألوان" : "Colors"}</span>
      </div>
    </div>
  );
}

/** Miniature specimens for actions, forms, pickers, navigation, and layout components. */
export const CONTROL_SPECIMENS: Record<string, (props: Props) => ReactNode> = {
  button: ButtonSpecimen,
  input: InputSpecimen,
  textarea: TextareaSpecimen,
  select: SelectSpecimen,
  "inline-edit": InlineEditSpecimen,
  "rich-text-editor": RichTextSpecimen,
  field: FieldSpecimen,
  label: LabelSpecimen,
  checkbox: CheckboxSpecimen,
  radio: RadioSpecimen,
  switch: SwitchSpecimen,
  segmented: SegmentedSpecimen,
  rating: RatingSpecimen,
  calendar: CalendarSpecimen,
  "color-picker": ColorPickerSpecimen,
  "file-dropzone": FileDropzoneSpecimen,
  "image-cropper": ImageCropperSpecimen,
  "signature-pad": SignaturePadSpecimen,
  menu: MenuSpecimen,
  breadcrumb: BreadcrumbSpecimen,
  pagination: PaginationSpecimen,
  tree: TreeSpecimen,
  accordion: AccordionSpecimen,
  collapsible: CollapsibleSpecimen,
  carousel: CarouselSpecimen,
  resizable: ResizableSpecimen,
  "scroll-area": ScrollAreaSpecimen,
  separator: SeparatorSpecimen,
};
