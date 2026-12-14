"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { ConfirmButton } from "@/components/okui/confirm-button";

const CASES = [
  { timeout: 4000, code: "timeout={4000}" },
  { timeout: false, code: "timeout={false}" },
] as const;

// An unanswered question goes back to rest after `timeout`. The bar counts it down, and waits while
// the pointer rests on the control. `timeout={false}` keeps the question until it is answered.
export default function ConfirmButtonTimeoutExample() {
  const [timedOut, setTimedOut] = useState<string>();

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {CASES.map(({ timeout, code }) => (
        <div
          key={code}
          className="relative flex flex-col items-start gap-2 rounded-(--ok-radius-surface) p-4 shadow-md bg-card"
        >
          {timedOut === code ? <Beam once tone="warning" /> : null}
          <code dir="ltr" className="text-xs text-muted-foreground">
            {code}
          </code>
          <ConfirmButton
            variant="secondary"
            timeout={timeout}
            timeoutProgress={timeout !== false}
            label="Sign out everywhere"
            prompt="Sign out?"
            confirmLabel="Sign out"
            onOpenChange={(_open, { reason }) => {
              if (reason !== "timeout") return;
              setTimedOut(code);
              setTimeout(() => setTimedOut(undefined), 2000);
            }}
          />
          <p role="status" className="min-h-5 text-sm text-warning">
            {timedOut === code ? "Timed out: nothing was done." : ""}
          </p>
        </div>
      ))}
    </div>
  );
}
