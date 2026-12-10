"use client";

import { MorphSelect } from "@/components/okui/morph-select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const priority = [
  { value: "none", label: "No priority" },
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

// `fit` makes the trigger as wide as its label, and `align="end"` keeps its end edge where it is
// while the surface grows toward the start, for a trigger that sits at the end of a row.
export default function MorphSelectAlignExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-(--ok-radius-surface) border border-border p-4">
      <span className="text-sm">Priority</span>
      <MorphSelect
        label="Priority"
        hideLabel
        fit
        align="end"
        items={priority}
        defaultValue="high"
        onValueChange={outcome} // @outcome
      />
    </div>
  );
}
