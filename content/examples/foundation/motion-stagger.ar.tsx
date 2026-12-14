"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// `ok-rise` plays when the element has `data-enter`, and `--ok-i` is its place in the row: each one
// starts 30ms after the one before. Nothing moves on the first paint; Replay mounts the list again.
// Under "reduce motion" the utility has no rule, so the rows are simply there.
const rows = ["فاتورة 1042", "فاتورة 1043", "فاتورة 1044", "فاتورة 1045", "فاتورة 1046"];

export default function FoundationMotionStaggerExample() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Button variant="secondary" onClick={() => setRun((now) => now + 1)}>
        إعادة التشغيل
      </Button>
      <ul key={run} className="flex flex-col gap-2">
        {rows.map((row, index) => (
          <li
            key={row}
            data-enter={run > 0 ? "" : undefined}
            className="ok-rise rounded-(--ok-radius-surface) border border-border-strong px-3 py-2 text-sm"
            style={{ "--ok-i": index } as React.CSSProperties}
          >
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}
