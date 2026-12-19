"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// The same trip on each easing, slowed to three times --ok-dur-modal so the curves can be told
// apart. The blocks move with `translate`, which the compositor runs, and follow the reading
// direction through --ok-dir (1 in LTR, -1 in RTL). Under "reduce motion" they jump.
const curves = [
  { name: "ease-out", value: "var(--ok-ease-out)" },
  { name: "ease-in-out", value: "var(--ok-ease-in-out)" },
  { name: "ease-drawer", value: "var(--ok-ease-drawer)" },
  { name: "linear", value: "linear" },
] as const;

export default function FoundationMotionEasingExample() {
  const [moved, setMoved] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex flex-col gap-3">
        {curves.map((curve) => (
          <div key={curve.name} className="flex items-center gap-3">
            <code dir="ltr" className="w-24 shrink-0 text-xs font-medium text-muted-foreground">
              {curve.name}
            </code>
            <div className="h-6 w-60 max-w-full rounded-(--ok-radius-control) bg-muted p-0.5">
              <span
                className="block size-5 rounded-[calc(var(--ok-radius-control)-2px)] bg-primary"
                style={{
                  translate: moved ? "calc(var(--ok-dir) * 13.5rem) 0" : "0 0",
                  transitionProperty: "translate",
                  transitionDuration: "calc(var(--ok-dur-modal) * 3)",
                  transitionTimingFunction: curve.value,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={moved}
          onClick={() => setMoved((v) => !v)}
        >
          {moved ? "إعادة" : "تشغيل"}
        </Button>
      </div>
    </div>
  );
}
