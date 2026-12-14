"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// Each bar takes the duration of one token. With "reduce motion" on in the system settings every
// duration is 1ms, and the squares jump.
const durations = [
  { name: "press", token: "--ok-dur-press" },
  { name: "hover", token: "--ok-dur-hover" },
  { name: "popover", token: "--ok-dur-popover" },
  { name: "menu", token: "--ok-dur-menu" },
  { name: "modal", token: "--ok-dur-modal" },
] as const;

export default function FoundationMotionDurationsExample() {
  const [moved, setMoved] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Button variant="secondary" aria-pressed={moved} onClick={() => setMoved((now) => !now)}>
        تشغيل
      </Button>
      {durations.map((row) => (
        <div key={row.name} className="flex items-center gap-3">
          <code dir="ltr" className="w-16 shrink-0 text-xs text-muted-foreground">
            {row.name}
          </code>
          <div className="relative h-6 flex-1 rounded-sm bg-muted">
            <span
              className="absolute top-0 size-6 rounded-sm bg-primary transition-[inset-inline-start]"
              style={{
                insetInlineStart: moved ? "calc(100% - 1.5rem)" : "0px",
                transitionDuration: `var(${row.token})`,
                transitionTimingFunction: "var(--ok-ease-out)",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
