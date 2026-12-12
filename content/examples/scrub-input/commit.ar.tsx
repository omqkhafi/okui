"use client";

import { useState } from "react";

import { ScrubInput } from "@/components/okui/scrub-input";

// `onValueChange` runs on every step of a drag, so it is for what you show. `onValueCommit` runs
// once, when the pointer is let go or a key is released, so it is for what you save.
export default function ScrubInputCommitExample() {
  const [live, setLive] = useState<number | null>(50);
  const [saved, setSaved] = useState<number | null>(50);
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput
        label="الحجم"
        value={live}
        onValueChange={setLive}
        onValueCommit={setSaved}
        min={0}
        max={100}
        fullWidth
      />
      <p className="text-sm text-muted-foreground">
        الحالية: {live} · المحفوظة: {saved}
      </p>
    </div>
  );
}
