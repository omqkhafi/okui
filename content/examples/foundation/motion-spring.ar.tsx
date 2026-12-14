"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { Button } from "@/components/okui/button";
import { DURATION, EASE_OUT, SPRING_BOUNCE, SPRING_SWAP } from "@/lib/okui/motion";

// One tween and two springs, from lib/okui/motion. Press the button twice in a row, before they
// arrive: the tween turns back from where it is with a new clock, and a spring keeps the speed it
// has and bends into the new path. The track is mirrored on an RTL page, so "forward" is always
// toward the end of the line. Under "reduce motion" every one of them is at the other end at once.
const rows = [
  { name: "tween", transition: { duration: DURATION.menu, ease: EASE_OUT } },
  { name: "SPRING_SWAP", transition: SPRING_SWAP },
  { name: "SPRING_BOUNCE", transition: SPRING_BOUNCE },
] as const;

export default function FoundationMotionSpringExample() {
  const [moved, setMoved] = useState(false);
  const reduced = useReducedMotion() ?? false;
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Button variant="secondary" aria-pressed={moved} onClick={() => setMoved((now) => !now)}>
        تشغيل
      </Button>
      {rows.map((row) => (
        <div key={row.name} className="flex items-center gap-3">
          <code dir="ltr" className="w-32 shrink-0 text-xs text-muted-foreground">
            {row.name}
          </code>
          <div className="h-6 w-64 max-w-full rounded-sm bg-muted rtl:-scale-x-100">
            <motion.span
              className="block size-6 rounded-sm bg-primary"
              animate={{ x: moved ? "1000%" : "0%" }}
              transition={reduced ? { duration: 0 } : row.transition}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
