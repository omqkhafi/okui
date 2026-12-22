// SPDX-License-Identifier: Apache-2.0
"use client";

import type { ReactNode } from "react";

import type { HomeLang } from "./home-lang";

type Props = { lang: HomeLang };

/* ---------- AI Chat ---------- */
function MessageSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <div className="sp-row-gap">
        <span className="sp-chat-avatar">✦</span>
        <span className="sp-title">{ar ? "المساعد" : "Assistant"}</span>
        <span className="sp-label ms-auto" dir="ltr">
          12:04
        </span>
      </div>
      <p className="sp-body-sm">
        {ar
          ? "تم توليد السمات المتباينة وتحديث رموز CSS المنطقية."
          : "Generated contrast-safe tokens and updated logical CSS."}
      </p>
      <div className="sp-row-wrap">
        <span className="sp-pill sp-pill-soft">{ar ? "نسخ" : "Copy"}</span>
        <span className="sp-pill sp-pill-soft">{ar ? "إعادة" : "Retry"}</span>
      </div>
    </div>
  );
}

function BubbleSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <div className="sp-bubble-out">
        {ar ? "هل يدعم RTL بالكامل؟" : "Does it support full RTL?"}
      </div>
      <div className="sp-bubble-in">
        {ar ? "نعم، كل المكوّنات والسمات والأيقونات." : "Yes — every control, token, and icon."}
      </div>
    </div>
  );
}

function MessageScrollerSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-scroller-demo" aria-hidden="true">
      <div className="sp-bubble-in sp-w-80">
        {ar ? "تم فحص 97 مكوّنًا…" : "Checked 97 components…"}
      </div>
      <div className="sp-bubble-out">{ar ? "اعرض الملخص" : "Show summary"}</div>
      <span className="sp-scroll-pill">↓ {ar ? "رسالتان جديدتان" : "2 new"}</span>
    </div>
  );
}

function MarkdownSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-2xs" aria-hidden="true">
      <p className="sp-title">{ar ? "التثبيت" : "Installation"}</p>
      <p className="sp-body-sm">
        {ar ? "شغّل الأمر " : "Run "}
        <span className="sp-kbd" dir="ltr">
          shadcn init
        </span>
      </p>
      <div className="sp-md-li">
        <span className="sp-muted">•</span>
        <span className="sp-label">{ar ? "ملف سمات محايدة" : "Neutral theme tokens"}</span>
      </div>
    </div>
  );
}

function AttachmentSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <div className="sp-attach-row">
        <span className="sp-pill sp-pill-info" dir="ltr">
          PDF
        </span>
        <div className="sp-attach-meta">
          <span className="sp-body-strong truncate" dir="ltr">
            spec-v2.pdf
          </span>
          <span className="sp-label" dir="ltr">
            1.4 MB
          </span>
        </div>
        <span className="sp-muted">×</span>
      </div>
      <div className="sp-attach-row">
        <span className="sp-pill sp-pill-success" dir="ltr">
          PNG
        </span>
        <div className="sp-attach-meta">
          <span className="sp-body-strong truncate">{ar ? "لقطة الواجهة" : "preview.png"}</span>
        </div>
        <span className="sp-muted">×</span>
      </div>
    </div>
  );
}

function SuggestionsSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const items = ar
    ? ["لخّص التغييرات", "اكتب اختبارًا", "افحص التباين", "ترجم للعربية"]
    : ["Summarize PR", "Write tests", "Audit contrast", "Translate AR"];
  return (
    <div className="sp-surface sp-sugg-grid" aria-hidden="true">
      {items.map((t) => (
        <span key={t} className="sp-sugg-chip">
          {t}
        </span>
      ))}
    </div>
  );
}

function ModelPickerSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-float sp-menu" aria-hidden="true">
      <div className="sp-cmd-row sp-row-between" data-active="">
        <span dir="ltr">OK-Pro 4</span>
        <span className="sp-pill sp-pill-success">{ar ? "سريع" : "Fast"}</span>
      </div>
      <div className="sp-cmd-row sp-row-between">
        <span dir="ltr">OK-Reason</span>
        <span className="sp-label" dir="ltr">
          128k
        </span>
      </div>
    </div>
  );
}

function CitationSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <p className="sp-body-sm">
        {ar ? "تلتزم السمات بتباين 4.5:1 " : "Themes enforce 4.5:1 contrast "}
        <span className="sp-cite-num">1</span> {ar ? "وعلامات تركيز 3:1 " : "and 3:1 focus marks "}
        <span className="sp-cite-num">2</span>
      </p>
      <div className="sp-cite-foot" dir="ltr">
        <span className="sp-cite-num">1</span>
        <span className="sp-label truncate">docs/design-system.md</span>
      </div>
    </div>
  );
}

function VoiceSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const bars = [35, 70, 95, 60, 85, 45, 75, 40];
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <div className="sp-voice-row">
        <span className="sp-voice-mic">●</span>
        <div className="sp-voice-eq" dir="ltr">
          {bars.map((h, i) => (
            <span key={i} className="sp-wave-bar" style={{ blockSize: `${h}%` }} />
          ))}
        </div>
        <span className="sp-label" dir="ltr">
          0:14
        </span>
      </div>
      <span className="sp-label">{ar ? "يستمع الآن…" : "Listening…"}</span>
    </div>
  );
}

function VoiceNoteSpecimen() {
  const bars = [28, 56, 82, 46, 92, 70, 38, 84, 62, 34, 74, 52, 88, 44, 64, 30];
  return (
    <div className="sp-surface sp-vnote" dir="ltr" aria-hidden="true">
      <span className="sp-vnote-play">▶</span>
      <div className="sp-vnote-eq">
        {bars.map((h, i) => (
          <span
            key={i}
            className="sp-wave-bar"
            style={{ blockSize: `${h}%`, opacity: i < 8 ? 1 : 0.32 }}
          />
        ))}
      </div>
      <span className="sp-label">0:42</span>
    </div>
  );
}

/* ---------- AI Agents ---------- */
function AgentStatusSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-col-center" aria-hidden="true">
      <span className="sp-status-pill">
        <span className="sp-dot-live" />
        <span className="sp-title">{ar ? "يعمل الوكيل" : "Agent running"}</span>
      </span>
      <span className="sp-label">{ar ? "3 أدوات · 1.8 ث" : "3 tools · 1.8s elapsed"}</span>
    </div>
  );
}

function ActivitySpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const rows = ar
    ? [
        ["قرأ registry.json", "الآن"],
        ["شغّل الفحوصات", "4ث"],
        ["حدّث التوثيق", "12ث"],
      ]
    : [
        ["Read registry.json", "now"],
        ["Ran verify suite", "4s"],
        ["Updated docs", "12s"],
      ];
  return (
    <div className="sp-surface sp-stack-2xs" aria-hidden="true">
      {rows.map(([t, ago]) => (
        <div key={t} className="sp-row-between">
          <span className="sp-body-sm truncate">{t}</span>
          <span className="sp-label">{ago}</span>
        </div>
      ))}
    </div>
  );
}

function ReasoningSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-reason" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-title">{ar ? "فكّر لمدة 3 ثوانٍ" : "Thought for 3s"}</span>
        <span className="sp-muted">⌃</span>
      </div>
      <p className="sp-reason-body">
        {ar
          ? "فحص تباين الألوان والتحقق من قواعد CSS المنطقية قبل التعديل…"
          : "Checking contrast ratios and logical CSS invariants before editing…"}
      </p>
    </div>
  );
}

function ToolSpecimen() {
  return (
    <div className="sp-surface sp-stack-xs" dir="ltr" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-kbd">search_docs</span>
        <span className="sp-pill sp-pill-success">200 OK</span>
      </div>
      <div className="sp-trace-step">
        <span className="sp-muted truncate">{`{ query: "focus mark" }`}</span>
      </div>
    </div>
  );
}

function PlanSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  const steps = ar
    ? [
        { t: "تحليل البنية", s: "done" },
        { t: "بناء المكوّن", s: "active" },
        { t: "تشغيل الاختبارات", s: "todo" },
      ]
    : [
        { t: "Inspect tokens", s: "done" },
        { t: "Build component", s: "active" },
        { t: "Run verify suite", s: "todo" },
      ];
  return (
    <div className="sp-surface sp-stack-2xs" aria-hidden="true">
      {steps.map((st) => (
        <div key={st.t} className="sp-check-row">
          <span className="sp-plan-dot" data-state={st.s}>
            {st.s === "done" ? "✓" : st.s === "active" ? "•" : ""}
          </span>
          <span className={st.s === "todo" ? "sp-muted" : "sp-body-sm"}>{st.t}</span>
        </div>
      ))}
    </div>
  );
}

function ConfirmationSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-title">{ar ? "نشر الترحيل؟" : "Run migration?"}</span>
        <span className="sp-pill sp-pill-warn">{ar ? "تأكيد" : "Confirm"}</span>
      </div>
      <div className="sp-trace-actions">
        <span className="sp-mini-btn sp-mini-primary">{ar ? "موافقة" : "Approve"}</span>
        <span className="sp-mini-btn sp-mini-ghost">{ar ? "إلغاء" : "Cancel"}</span>
      </div>
    </div>
  );
}

function QuestionSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <span className="sp-title">{ar ? "أي سمة تفضّل؟" : "Which theme preset?"}</span>
      <div className="sp-row-wrap">
        <span className="sp-mini-btn sp-mini-primary">{ar ? "محايدة" : "Neutral"}</span>
        <span className="sp-mini-btn sp-mini-soft">{ar ? "رمادية" : "Slate"}</span>
        <span className="sp-mini-btn sp-mini-soft">{ar ? "دافئة" : "Stone"}</span>
      </div>
    </div>
  );
}

function ContextSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-label">{ar ? "نافذة السياق" : "Context window"}</span>
        <span className="sp-body-strong" dir="ltr">
          42k / 128k
        </span>
      </div>
      <div className="sp-meter-track">
        <span className="sp-meter-fill sp-tone-primary" style={{ inlineSize: "34%" }} />
      </div>
      <div className="sp-row-wrap" dir="ltr">
        <span className="sp-pill sp-pill-soft">AGENTS.md</span>
        <span className="sp-pill sp-pill-soft">+4 files</span>
      </div>
    </div>
  );
}

function TerminalSpecimen() {
  return (
    <div className="sp-term" dir="ltr" aria-hidden="true">
      <div className="sp-term-line">
        <span className="sp-term-prompt">$</span> bun run verify
      </div>
      <div className="sp-term-ok">✓ 5,996 tests passed</div>
      <div className="sp-term-ok">✓ registry built</div>
    </div>
  );
}

function StackTraceSpecimen() {
  return (
    <div className="sp-surface sp-stack-2xs" dir="ltr" aria-hidden="true">
      <span className="sp-err-text sp-body-strong">TypeError: invalid preset</span>
      <div className="sp-trace-frame">preset-code.ts:84</div>
      <div className="sp-trace-frame sp-muted">route.ts:21</div>
    </div>
  );
}

function DiffReviewSpecimen() {
  return (
    <div className="sp-surface sp-diff" dir="ltr" aria-hidden="true">
      <div className="sp-row-between">
        <span className="sp-label">button.tsx</span>
        <span className="sp-diff-counts">
          <span className="sp-diff-add-txt">+4</span> <span className="sp-diff-del-txt">-2</span>
        </span>
      </div>
      <div className="sp-diff-del">- padding-left: 12px;</div>
      <div className="sp-diff-add">+ padding-inline-start: 12px;</div>
    </div>
  );
}

function MarkerSpecimen({ lang }: Props) {
  const ar = lang === "ar";
  return (
    <div className="sp-surface sp-stack-xs" aria-hidden="true">
      <p className="sp-body-sm">
        {ar ? "تُطبَّق " : "All controls use "}
        <mark className="sp-mark">{ar ? "قواعد CSS المنطقية" : "logical CSS tokens"}</mark>
        {ar ? " في كل مكوّن." : " automatically."}
      </p>
      <div className="sp-row-wrap">
        <span className="sp-pill sp-pill-warn">{ar ? "علامة 1" : "Note 1"}</span>
        <span className="sp-pill sp-pill-info">{ar ? "تمت المراجعة" : "Reviewed"}</span>
      </div>
    </div>
  );
}

/** Miniature specimens for all AI chat and AI agent components. */
export const AI_SPECIMENS: Record<string, (props: Props) => ReactNode> = {
  message: MessageSpecimen,
  bubble: BubbleSpecimen,
  "message-scroller": MessageScrollerSpecimen,
  markdown: MarkdownSpecimen,
  attachment: AttachmentSpecimen,
  suggestions: SuggestionsSpecimen,
  "model-picker": ModelPickerSpecimen,
  citation: CitationSpecimen,
  voice: VoiceSpecimen,
  "voice-note": VoiceNoteSpecimen,
  "agent-status": AgentStatusSpecimen,
  activity: ActivitySpecimen,
  reasoning: ReasoningSpecimen,
  tool: ToolSpecimen,
  plan: PlanSpecimen,
  confirmation: ConfirmationSpecimen,
  question: QuestionSpecimen,
  context: ContextSpecimen,
  terminal: TerminalSpecimen,
  "stack-trace": StackTraceSpecimen,
  "diff-review": DiffReviewSpecimen,
  marker: MarkerSpecimen,
};
