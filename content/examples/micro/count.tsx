"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// Only the digits that changed roll in via `ok-roll`; unchanged digits stay anchored in place.
// Latin digits stay in an LTR run, as they read in Arabic too.
export default function MicroCountExample() {
  const [total, setTotal] = useState(1280);
  const digits = String(total).padStart(4, "0").split("");
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-muted-foreground">Orders today</span>
        <span dir="ltr" className="text-3xl font-semibold tabular-nums" aria-live="polite">
          {digits.map((digit, index) => (
            <span key={`${index}-${digit}`} className="ok-roll inline-block">
              {digit}
            </span>
          ))}
        </span>
      </div>
      <Button variant="secondary" size="sm" onClick={() => setTotal((now) => now + 1 + (now % 17))}>
        Add an order
      </Button>
    </div>
  );
}
