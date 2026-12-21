"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// A popup written directly with OKUI motion tokens. Toggling Reduce motion stands in for the
// system setting: scale and slide drop away, leaving only a short fade on --ok-popup-fade while
// keeping the exact same end state.
export default function FoundationMotionReducedExample() {
  const [open, setOpen] = useState(true);
  const [reduced, setReduced] = useState(false);
  const full = !reduced;
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={reduced ? "default" : "secondary"}
          size="sm"
          aria-pressed={reduced}
          onClick={() => setReduced((now) => !now)}
        >
          تقليل الحركة: {reduced ? "مفعّل" : "متوقف"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-expanded={open}
          onClick={() => setOpen((now) => !now)}
        >
          {open ? "إخفاء النافذة" : "إظهار النافذة"}
        </Button>
      </div>
      <div className="flex min-h-20 items-center justify-center rounded-(--ok-radius-surface) bg-muted/50 p-4">
        <div
          role="status"
          className="w-full rounded-(--ok-radius-surface) bg-popover p-3.5 text-sm text-popover-foreground shadow-lg"
          style={{
            opacity: open ? 1 : 0,
            scale: open || !full ? "1" : "var(--ok-popup-scale)",
            translate: open || !full ? "0 0" : "0 var(--ok-popup-slide)",
            transitionProperty: full ? "opacity, scale, translate" : "opacity",
            transitionDuration: full ? "var(--ok-dur-popover)" : "var(--ok-popup-fade)",
            transitionTimingFunction: "var(--ok-ease-out)",
          }}
        >
          {open ? "تم حفظ المسودة. لا يحتاج شيء هنا إلى حركة ليُفهم." : ""}
        </div>
      </div>
    </div>
  );
}
