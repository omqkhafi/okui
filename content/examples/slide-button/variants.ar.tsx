"use client";

import { SlideButton, type SlideButtonVariant } from "@/components/okui/slide-button";

const VARIANTS: { variant: SlideButtonVariant; label: string; done: string }[] = [
  { variant: "default", label: "اسحب للنشر", done: "نُشر" },
  { variant: "secondary", label: "اسحب للأرشفة", done: "أُرشف" },
  { variant: "destructive", label: "اسحب للحذف", done: "حُذف" },
];

// Drag each handle to the end, or let go halfway and watch it return.
export default function SlideButtonVariantsArExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {VARIANTS.map(({ variant, label, done }) => (
        <figure key={variant} className="flex flex-col gap-2">
          <div className="flex justify-center rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
            <SlideButton variant={variant} label={label} successText={done} />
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
