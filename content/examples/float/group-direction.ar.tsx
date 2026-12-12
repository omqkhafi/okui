"use client";

import { useState } from "react";

import { FloatGroup, type FloatDirection } from "@/components/okui/float";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// direction sets where the stack grows from its first child. start and end follow the page direction.
export default function FloatGroupDirectionExample() {
  const [direction, setDirection] = useState<FloatDirection>("down");

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="p-4">
        <ToggleGroup
          size="sm"
          variant="outline"
          aria-label="الاتجاه"
          value={[direction]}
          deselectable={false}
          onValueChange={(value) => setDirection(value[0] as FloatDirection)}
        >
          <ToggleGroupItem value="up">أعلى</ToggleGroupItem>
          <ToggleGroupItem value="down">أسفل</ToggleGroupItem>
          <ToggleGroupItem value="start">بداية</ToggleGroupItem>
          <ToggleGroupItem value="end">نهاية</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <FloatGroup anchor="container" position="center" direction={direction} aria-label="الخطوات">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          واحد
        </span>
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          اثنان
        </span>
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          ثلاثة
        </span>
      </FloatGroup>
    </div>
  );
}
