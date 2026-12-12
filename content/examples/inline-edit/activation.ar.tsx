"use client";

import { useState } from "react";

import { InlineEdit } from "@/components/okui/inline-edit";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

type Mode = "click" | "dblclick" | "focus" | "button";

export default function InlineEditActivationExample() {
  const [mode, setMode] = useState<Mode>("click");
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented
        aria-label="ما الذي يبدأ التحرير"
        value={mode}
        onValueChange={(next) => setMode(next as Mode)}
      >
        <SegmentedItem value="click">نقرة</SegmentedItem>
        <SegmentedItem value="dblclick">نقرتان</SegmentedItem>
        <SegmentedItem value="focus">تركيز</SegmentedItem>
        <SegmentedItem value="button">زر</SegmentedItem>
      </Segmented>
      <InlineEdit key={mode} activationMode={mode} label="اسم المشروع" defaultValue="تطبيق أطلس" />
    </div>
  );
}
