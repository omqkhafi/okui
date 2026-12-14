"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// The same trip on each easing, slowed to three times --ok-dur-modal so the curves can be told
// apart. The squares move with `translate`, which the compositor runs, and in the direction of the
// line: --ok-dir is 1 on a LTR page and -1 on an RTL one. Under "reduce motion" they jump.
const curves = [
  { name: "ease-out", value: "var(--ok-ease-out)" },
  { name: "ease-in-out", value: "var(--ok-ease-in-out)" },
  { name: "ease-drawer", value: "var(--ok-ease-drawer)" },
  { name: "linear", value: "linear" },
] as const;

export default function FoundationMotionEasingExample() {
  const [moved, setMoved] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Button variant="secondary" aria-pressed={moved} onClick={() => setMoved((now) => !now)}>
        تشغيل
      </Button>
      {curves.map((curve) => (
        <div key={curve.name} className="flex items-center gap-3">
          <code dir="ltr" className="w-24 shrink-0 text-xs text-muted-foreground">
            {curve.name}
          </code>
          <div className="h-6 w-64 max-w-full rounded-sm bg-muted">
            <span
              className="block size-6 rounded-sm bg-primary"
              style={{
                translate: moved ? "calc(var(--ok-dir) * 14.5rem) 0" : "0 0",
                transitionProperty: "translate",
                transitionDuration: "calc(var(--ok-dur-modal) * 3)",
                transitionTimingFunction: curve.value,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
