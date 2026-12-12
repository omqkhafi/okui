"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// motion sets how a float shows and hides: scale and fade, fade only, or at once.
export default function FloatMotionExample() {
  const [visible, setVisible] = useState(true);
  const [motion, setMotion] = useState<"scale" | "fade" | "none">("scale");

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <ToggleGroup
          size="sm"
          variant="outline"
          aria-label="الحركة"
          value={[motion]}
          deselectable={false}
          onValueChange={(value) => setMotion(value[0] as typeof motion)}
        >
          <ToggleGroupItem value="scale">تكبير</ToggleGroupItem>
          <ToggleGroupItem value="fade">تلاشٍ</ToggleGroupItem>
          <ToggleGroupItem value="none">بلا</ToggleGroupItem>
        </ToggleGroup>
        <Button size="sm" variant="outline" onClick={() => setVisible((value) => !value)}>
          {visible ? "إخفاء" : "إظهار"}
        </Button>
      </div>
      <Float anchor="container" position="center" visible={visible} motion={motion}>
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          أنا هنا
        </span>
      </Float>
    </div>
  );
}
