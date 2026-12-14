// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState, type CSSProperties } from "react";

import { Button } from "@/components/okui/button";

type Mode = "whole" | "letter" | "letter-inline" | "word" | "sweep";

// Real Arabic labels, each as a before and an after. The first has joined letters, the second
// mixes in Latin text and digits, the third is long and carries tanwin.
const LABELS = [
  { id: "joined", note: "Joined letters", from: "حفظ التغييرات", to: "تم الحفظ بنجاح" },
  { id: "mixed", note: "Latin mixed in", from: "تنزيل ملف PDF", to: "تم تنزيل PDF بحجم 2.4MB" },
  {
    id: "long",
    note: "Long, with tanwin",
    from: "جارٍ إرسال الطلب إلى الخادم، يرجى الانتظار قليلًا",
    to: "تعذّر إكمال الطلب، حاول مرة أخرى بعد قليل",
  },
] as const;

const TECHNIQUES: { mode: Mode; title: string; note: string }[] = [
  {
    mode: "whole",
    title: "(a) Whole label",
    note: "The label is one box. This is what the Button ships.",
  },
  {
    mode: "letter",
    title: "(b) Per letter",
    note: "Each grapheme sits in its own inline-block, so each is shaped alone. Look for letters that should join but stand apart.",
  },
  {
    mode: "letter-inline",
    title: "(b2) Per letter, inline, fade only",
    note: "A control for (b): the same spans left inline, with opacity only.",
  },
  {
    mode: "word",
    title: "(c) Per word",
    note: "Each word is a box with a staggered delay. Words never join across a space.",
  },
  {
    mode: "sweep",
    title: "(d) Reveal sweep",
    note: "One box, revealed by a mask that moves along the reading direction, so it runs right to left here.",
  },
];

const SIZES = [
  { id: "button", label: "Button text", className: "" },
  { id: "large", label: "Large", className: "h-auto py-2 text-2xl" },
  { id: "display", label: "Display", className: "h-auto py-3 px-5 text-5xl" },
] as const;

const segmenter = new Intl.Segmenter("ar", { granularity: "grapheme" });
const graphemes = (text: string) => Array.from(segmenter.segment(text), (part) => part.segment);
const index = (i: number) => ({ "--i": i }) as CSSProperties;

function Swap({ text, mode }: { text: string; mode: Mode }) {
  if (mode === "letter" || mode === "letter-inline") {
    return (
      <span className="lab-label">
        {graphemes(text).map((letter, i) =>
          letter === " " ? (
            " "
          ) : (
            <span
              key={`${i}-${letter}`}
              className={mode === "letter" ? "lab-letter" : "lab-letter-inline"}
              style={index(i)}
            >
              {letter}
            </span>
          ),
        )}
      </span>
    );
  }
  if (mode === "word") {
    return (
      <span className="lab-label">
        {text.split(" ").map((word, i) => (
          <span key={`${i}-${word}`}>
            {i > 0 ? " " : null}
            <span className="lab-word" style={index(i)}>
              {word}
            </span>
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={`lab-label ${mode === "sweep" ? "lab-sweep" : "lab-whole"}`}>{text}</span>
  );
}

function Panel({
  theme,
  mode,
  step,
  size,
}: {
  theme: "light" | "dark";
  mode: Mode;
  step: number;
  size: string;
}) {
  return (
    <div
      className={`${theme} flex flex-col gap-3 rounded-xl border border-border bg-background p-4 text-foreground`}
      data-theme={theme}
    >
      <p className="text-xs text-muted-foreground">{theme === "light" ? "Light" : "Dark"}</p>
      {LABELS.map((label) => {
        const text = step % 2 === 0 ? label.from : label.to;
        return (
          <div key={label.id} className="flex flex-col items-start gap-1">
            <span className="text-xs text-muted-foreground">{label.note}</span>
            <Button variant="secondary" className={size} dir="rtl" lang="ar">
              <Swap key={`${step}-${text}`} text={text} mode={mode} />
            </Button>
          </div>
        );
      })}
    </div>
  );
}

function Technique({
  mode,
  title,
  note,
  all,
  size,
}: {
  mode: Mode;
  title: string;
  note: string;
  all: number;
  size: string;
}) {
  const [own, setOwn] = useState(0);
  const step = all + own;
  return (
    <section aria-labelledby={`t-${mode}`} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id={`t-${mode}`} className="text-lg font-semibold">
          {title}
        </h2>
        <Button size="sm" variant="secondary" onClick={() => setOwn(own + 1)}>
          Replay
        </Button>
      </div>
      <p className="max-w-prose text-sm text-muted-foreground">{note}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel theme="light" mode={mode} step={step} size={size} />
        <Panel theme="dark" mode={mode} step={step} size={size} />
      </div>
    </section>
  );
}

export function TextLab() {
  const [all, setAll] = useState(0);
  const [size, setSize] = useState<(typeof SIZES)[number]["id"]>("button");
  const className = SIZES.find((entry) => entry.id === size)?.className ?? "";
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 p-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold">Button text effects, in Arabic</h1>
        <p className="max-w-prose text-sm text-muted-foreground">
          A decision page, not part of the library. Each technique swaps between the same real
          labels. Replay it and watch whether letters that should join still join while they
          animate. Only (a) ships inside the Button.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <fieldset className="flex items-center gap-3 text-sm">
            <legend className="sr-only">Size</legend>
            {SIZES.map((entry) => (
              <label key={entry.id} className="flex items-center gap-1.5">
                <input
                  type="radio"
                  name="size"
                  checked={size === entry.id}
                  onChange={() => setSize(entry.id)}
                />
                {entry.label}
              </label>
            ))}
          </fieldset>
          <Button onClick={() => setAll(all + 1)}>Replay all</Button>
        </div>
      </header>
      {TECHNIQUES.map((technique) => (
        <Technique key={technique.mode} {...technique} all={all} size={className} />
      ))}
    </main>
  );
}
