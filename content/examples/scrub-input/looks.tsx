"use client";

import { ScrubInput } from "@/components/okui/scrub-input";

// The three looks every field has, and `focusRing` for the soft halo while it has the keyboard focus.
export default function ScrubInputLooksExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput variant="outline" label="Outline" defaultValue={10} fullWidth />
      <ScrubInput variant="soft" label="Soft" defaultValue={20} fullWidth />
      <ScrubInput variant="bare" label="Bare" defaultValue={30} fullWidth />
      <ScrubInput focusRing label="Ring" defaultValue={40} fullWidth />
    </div>
  );
}
