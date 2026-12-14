"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { EmptyState, type EmptyStatePreset } from "@/components/okui/empty-state";

const STATES = [
  { preset: "first-use", label: "First visit" },
  { preset: "no-data", label: "No data" },
  { preset: "no-results", label: "No results" },
  { preset: "error", label: "Failed" },
  { preset: "offline", label: "Offline" },
  { preset: "no-access", label: "No access" },
] as const satisfies readonly { preset: EmptyStatePreset; label: string }[];

// One EmptyState stays mounted and its preset changes. The part that changed plays its entrance
// again, and because it is a live region a screen reader says the new text once.
export default function EmptyStateMorphExample() {
  const [preset, setPreset] = useState<EmptyStatePreset>("first-use");

  return (
    <div className="flex w-xl max-w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {STATES.map((state) => (
          <Button
            key={state.preset}
            size="sm"
            variant={preset === state.preset ? "default" : "secondary"}
            aria-pressed={preset === state.preset}
            onClick={() => setPreset(state.preset)}
          >
            {state.label}
          </Button>
        ))}
      </div>
      <EmptyState preset={preset} variant="outline" live="polite" className="min-h-72" fill />
    </div>
  );
}
