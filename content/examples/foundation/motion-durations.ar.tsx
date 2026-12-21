"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// Each bar takes the duration of one token. With "reduce motion" on in the system settings every
// duration is 1ms, and the blocks jump.
const durations = [
  { name: "press", ms: "80ms", token: "--ok-dur-press" },
  { name: "hover", ms: "150ms", token: "--ok-dur-hover" },
  { name: "popover", ms: "200ms", token: "--ok-dur-popover" },
  { name: "menu", ms: "220ms", token: "--ok-dur-menu" },
  { name: "modal", ms: "280ms", token: "--ok-dur-modal" },
] as const;

export default function FoundationMotionDurationsExample() {
  const [moved, setMoved] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex flex-col gap-3">
        {durations.map((row) => (
          <div key={row.name} className="flex items-center gap-3">
            <div className="flex w-28 shrink-0 items-baseline justify-between gap-2">
              <code dir="ltr" className="text-xs font-medium text-foreground">
                {row.name}
              </code>
              <span dir="ltr" className="text-xs text-muted-foreground tabular-nums">
                {row.ms}
              </span>
            </div>
            <div className="relative h-6 flex-1 rounded-(--ok-radius-control) bg-muted p-0.5">
              <span
                className="block size-5 rounded-[calc(var(--ok-radius-control)-2px)] bg-primary transition-[margin-inline-start]"
                style={{
                  marginInlineStart: moved ? "calc(100% - 1.25rem)" : "0px",
                  transitionDuration: `var(${row.token})`,
                  transitionTimingFunction: "var(--ok-ease-out)",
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
