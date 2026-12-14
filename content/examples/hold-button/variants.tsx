"use client";

import { HoldButton, type HoldButtonVariant } from "@/components/okui/hold-button";

const VARIANTS: { variant: HoldButtonVariant; label: string; done: string }[] = [
  { variant: "default", label: "Publish", done: "Published" },
  { variant: "secondary", label: "Archive", done: "Archived" },
  { variant: "destructive", label: "Delete", done: "Deleted" },
];

// Hold each one. The fill is the solid form of the button under it.
export default function HoldButtonVariantsExample() {
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-3">
      {VARIANTS.map(({ variant, label, done }) => (
        <figure key={variant} className="flex flex-col gap-2">
          <div className="flex min-h-20 items-center justify-center rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
            <HoldButton variant={variant} successText={done}>
              {label}
            </HoldButton>
          </div>
          <figcaption className="text-center">
            <code dir="ltr" className="text-xs text-muted-foreground">
              variant="{variant}"
            </code>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
