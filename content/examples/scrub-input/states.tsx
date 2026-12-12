"use client";

import { ScrubInput } from "@/components/okui/scrub-input";

// A disabled field cannot be focused. A read-only one can, and is submitted, but a drag, a key and
// typing leave it as it is. An invalid one takes the destructive edge.
export default function ScrubInputStatesExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput disabled label="Disabled" defaultValue={12} fullWidth />
      <ScrubInput readOnly label="Read only" defaultValue={12} fullWidth />
      <ScrubInput invalid label="Invalid" defaultValue={12} fullWidth />
    </div>
  );
}
