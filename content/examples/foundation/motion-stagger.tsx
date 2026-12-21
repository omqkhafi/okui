"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// `ok-rise` plays when the element carries `data-enter`, and `--ok-i` sets its 30ms stagger index.
// Nothing moves on first paint; Replay mounts the rows again. Under reduced motion the utility
// turns off and rows appear immediately.
const rows = [
  { id: "Invoice 1042", amount: "SAR 420" },
  { id: "Invoice 1043", amount: "SAR 1,180" },
  { id: "Invoice 1044", amount: "SAR 650" },
  { id: "Invoice 1045", amount: "SAR 290" },
  { id: "Invoice 1046", amount: "SAR 840" },
] as const;

export default function FoundationMotionStaggerExample() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-foreground">Recent invoices</span>
        <Button variant="secondary" size="sm" onClick={() => setRun((now) => now + 1)}>
          Replay
        </Button>
      </div>
      <ul key={run} className="flex flex-col gap-1.5">
        {rows.map((row, index) => (
          <li
            key={row.id}
            data-enter={run > 0 ? "" : undefined}
            className="ok-rise flex items-center justify-between rounded-(--ok-radius-control) bg-muted/60 px-3 py-2 text-sm"
            style={{ "--ok-i": index } as React.CSSProperties}
          >
            <span className="text-foreground">{row.id}</span>
            <span dir="ltr" className="text-xs font-medium text-muted-foreground tabular-nums">
              {row.amount}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
