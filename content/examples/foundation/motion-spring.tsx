"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { Button } from "@/components/okui/button";
import { DURATION, EASE_OUT, SPRING_BOUNCE, SPRING_SWAP } from "@/lib/okui/motion";

// One tween and two springs, from lib/okui/motion. Press Play twice before they arrive: the tween
// starts a fresh clock while a spring keeps its momentum and bends smoothly into the return path.
// The track mirrors on RTL pages so forward always moves toward the end of the line.
const rows = [
  { name: "tween", transition: { duration: DURATION.menu, ease: EASE_OUT } },
  { name: "SPRING_SWAP", transition: SPRING_SWAP },
  { name: "SPRING_BOUNCE", transition: SPRING_BOUNCE },
] as const;

export default function FoundationMotionSpringExample() {
  const [moved, setMoved] = useState(false);
  const reduced = useReducedMotion() ?? false;
  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.name} className="flex items-center gap-3">
            <code dir="ltr" className="w-32 shrink-0 text-xs font-medium text-muted-foreground">
              {row.name}
            </code>
            <div className="h-6 w-56 max-w-full rounded-(--ok-radius-control) bg-muted p-0.5 rtl:-scale-x-100">
              <motion.span
                className="block size-5 rounded-[calc(var(--ok-radius-control)-2px)] bg-primary"
                animate={{ x: moved ? "1000%" : "0%" }}
                transition={reduced ? { duration: 0 } : row.transition}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Press twice mid-flight to test interruption.
        </p>
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={moved}
          onClick={() => setMoved((v) => !v)}
        >
          {moved ? "Return" : "Play"}
        </Button>
      </div>
    </div>
  );
}
