"use client";

import { HoldButton } from "@/components/okui/hold-button";

const TIMES = [500, 1000, 2000];

// The longer the hold, the heavier the action feels. Try all three.
export default function HoldButtonDurationArExample() {
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-3">
      {TIMES.map((ms) => (
        <figure key={ms} className="flex flex-col gap-2">
          <div className="flex min-h-20 items-center justify-center rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
            <HoldButton holdDuration={ms} successText="أُرسل">
              إرسال
            </HoldButton>
          </div>
          <figcaption className="text-center">
            <code dir="ltr" className="text-xs text-muted-foreground">
              holdDuration={"{"}
              {ms}
              {"}"}
            </code>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
