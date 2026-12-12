"use client";

import { useState } from "react";

import { ScrubInput } from "@/components/okui/scrub-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Drag the W to change the width. Shift moves ten at a time and Alt a tenth, and the arrow keys and
// typing work too.
export default function ScrubInputOverviewExample() {
  const [width, setWidth] = useState<number | null>(240);
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-40">
      <ScrubInput
        label="ع"
        aria-label="العرض"
        value={width}
        onValueChange={(next) => {
          setWidth(next);
          outcome(next); // @outcome
        }}
        min={0}
        unit="بكسل"
        fullWidth
      />
    </div>
  );
}
