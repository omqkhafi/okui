"use client";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Four fields in a panel, the way a design tool lays out a frame. Each label is a handle.
export default function ScrubInputInspectorExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="grid w-full max-w-xs grid-cols-2 gap-2">
      <ScrubInput label="X" aria-label="X" defaultValue={176} unit="px" fullWidth />
      <ScrubInput label="Y" aria-label="Y" defaultValue={132} unit="px" fullWidth />
      <ScrubInput label="W" aria-label="العرض" defaultValue={240} min={0} unit="px" fullWidth />
      <ScrubInput label="H" aria-label="الارتفاع" defaultValue={160} min={0} unit="px" fullWidth />
      <ScrubInput
        label="°"
        aria-label="الدوران"
        defaultValue={0}
        min={0}
        max={359}
        wrap
        fullWidth
      />
      <ScrubInput
        label="%"
        aria-label="الشفافية"
        defaultValue={100}
        min={0}
        max={100}
        fullWidth
        onValueCommit={outcome} // @outcome
      />
    </div>
  );
}
