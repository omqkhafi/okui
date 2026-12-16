"use client";

import { ScrubInput } from "@/components/okui/scrub-input";

// The two looks every field has, and `focusRing` for the soft halo while it has the keyboard focus.
export default function ScrubInputLooksExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput variant="soft" label="ناعم" defaultValue={20} fullWidth />
      <ScrubInput variant="bare" label="مجرد" defaultValue={30} fullWidth />
      <ScrubInput focusRing label="حلقة" defaultValue={40} fullWidth />
    </div>
  );
}
