"use client";

import { useState } from "react";

import { Rating } from "@/components/okui/rating";

// While a pointer is over the stars they show the score under it, and `onHoverChange` tells you
// which: the score, or `null` when the pointer leaves. A touch screen has no preview, since a tap
// picks the score at once.
export default function RatingPreviewExample() {
  const [preview, setPreview] = useState<number | null>(null);
  return (
    <div className="flex w-56 flex-col items-start gap-2">
      <Rating aria-label="التقييم" step={0.5} defaultValue={2} onHoverChange={setPreview} />
      <p className="text-sm text-muted-foreground tabular-nums">
        {preview === null ? "مرّر المؤشر على النجوم" : `المعاينة: ${preview}`}
      </p>
    </div>
  );
}
