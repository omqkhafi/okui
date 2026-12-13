"use client";

import { useState } from "react";

import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// An action whose `onClick` returns a promise shows its own pending state, and a result: the first
// retry fails and says so on the button, the second works and the list replaces the state.
export default function EmptyStateRetryExample() {
  const [attempts, setAttempts] = useState(0);

  if (attempts >= 2) {
    return (
      <div className="w-sm max-w-full rounded-(--ok-radius-surface) border border-border p-4 text-sm">
        Loaded 12 invoices.{" "}
        <button type="button" className="underline" onClick={() => setAttempts(0)}>
          Start over
        </button>
      </div>
    );
  }

  return (
    <EmptyState
      preset="error"
      size="sm"
      variant="outline"
      className="w-sm max-w-full"
      actions={
        <EmptyStateAction
          onClick={async () => {
            await wait(900);
            setAttempts((value) => value + 1);
            if (attempts === 0) throw new Error("Still offline");
          }}
        >
          Try again
        </EmptyStateAction>
      }
    />
  );
}
