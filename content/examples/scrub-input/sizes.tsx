"use client";

import { ScrubInput } from "@/components/okui/scrub-input";

// The height is the control token of the size, so a field sits level with a Button of its size.
export default function ScrubInputSizesExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <ScrubInput size="xs" label="XS" defaultValue={10} aria-label="Extra small" fullWidth />
      <ScrubInput size="sm" label="SM" defaultValue={10} aria-label="Small" fullWidth />
      <ScrubInput label="MD" defaultValue={10} aria-label="Default" fullWidth />
      <ScrubInput size="lg" label="LG" defaultValue={10} aria-label="Large" fullWidth />
      <ScrubInput size="xl" label="XL" defaultValue={10} aria-label="Extra large" fullWidth />
    </div>
  );
}
