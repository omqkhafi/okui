"use client";

import { useRef, useState } from "react";

import { HoldButton } from "@/components/okui/hold-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const STATES = {
  running: { word: "يعمل", row: "bg-muted/50", tone: "text-muted-foreground" },
  failed: { word: "فشلت إعادة التشغيل", row: "bg-destructive/15", tone: "text-destructive" },
  restarted: { word: "أُعيد تشغيله", row: "bg-success/15", tone: "text-success" },
};

// `onHold` returns a Promise: the button shows the work, then success or the error. Here the first
// try fails, so hold again.
export default function HoldButtonPendingArExample() {
  const [state, setState] = useState<keyof typeof STATES>("running");
  const tries = useRef(0);
  const { word, row, tone } = STATES[state];

  const restart = async () => {
    setState("running");
    await wait(1600);
    tries.current += 1;
    if (tries.current % 2 === 1) {
      setState("failed");
      throw new Error("The server did not answer");
    }
    setState("restarted");
  };

  return (
    <div className="flex w-full max-w-sm flex-col items-end gap-3 rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
      <div
        role="status"
        className={`flex w-full justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${row}`}
      >
        <span>خادم الإنتاج</span>
        <span className={`font-medium ${tone}`}>{word}</span>
      </div>
      <HoldButton
        loadingText="تجري إعادة التشغيل"
        successText="أُعيد التشغيل"
        errorText="حاول مرة أخرى"
        onHold={restart}
      >
        إعادة تشغيل الخادم
      </HoldButton>
    </div>
  );
}
