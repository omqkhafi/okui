"use client";

import { Select } from "@/components/okui/select";

const items = [
  { value: "a", label: "ألفا" },
  { value: "b", label: "بيتا" },
  { value: "c", label: "جاما" },
];

export default function MorphSelectSizesExample() {
  return (
    <div className="flex flex-wrap items-start gap-4">
      {(["xs", "sm", "default", "lg", "xl"] as const).map((size) => (
        <Select morph key={size} label={size} size={size} items={items} defaultValue="a" />
      ))}
    </div>
  );
}
