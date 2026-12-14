"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// The enter and exit of a popup, written out with its tokens. The first button stands in for the
// system setting, which a page cannot change: with it on, the scale and the slide are gone and only
// a short fade remains, --ok-popup-fade long. The component keeps its end state either way.
export default function FoundationMotionReducedExample() {
  const [open, setOpen] = useState(false);
  const [reduced, setReduced] = useState(false);
  const full = !reduced;
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          aria-pressed={reduced}
          onClick={() => setReduced((now) => !now)}
        >
          Reduce motion
        </Button>
        <Button variant="secondary" aria-expanded={open} onClick={() => setOpen((now) => !now)}>
          {open ? "Hide" : "Show"}
        </Button>
      </div>
      <div
        role="status"
        className="rounded-(--ok-radius-surface) border border-border-strong bg-popover p-4 text-sm text-popover-foreground"
        style={{
          opacity: open ? 1 : 0,
          scale: open || !full ? "1" : "var(--ok-popup-scale)",
          translate: open || !full ? "0 0" : "0 var(--ok-popup-slide)",
          transitionProperty: full ? "opacity, scale, translate" : "opacity",
          transitionDuration: full ? "var(--ok-dur-popover)" : "var(--ok-popup-fade)",
          transitionTimingFunction: "var(--ok-ease-out)",
        }}
      >
        {open ? "Saved. Nothing here needs motion to be understood." : ""}
      </div>
    </div>
  );
}
