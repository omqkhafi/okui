"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// A number that changes rolls in only where it changed: a digit that is the same keeps its place,
// and a new one rises into it with `ok-roll`. The key is the place and the digit, so React replaces
// exactly the digits that differ. Latin digits are kept in a left to right run, as they read in Arabic.
export default function MicroCountExample() {
  const [total, setTotal] = useState(1280);
  const digits = String(total).padStart(4, "0").split("");
  return (
    <div className="flex items-center gap-4">
      <span dir="ltr" className="text-3xl font-semibold tabular-nums" aria-live="polite">
        {digits.map((digit, index) => (
          <span key={`${index}-${digit}`} className="ok-roll inline-block">
            {digit}
          </span>
        ))}
      </span>
      <Button variant="secondary" onClick={() => setTotal((now) => now + 1 + (now % 17))}>
        Add an order
      </Button>
    </div>
  );
}
