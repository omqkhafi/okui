"use client";

import { Label } from "@/components/okui/label";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

// `size` is set once on the Input: it gives the field its height and the rows of the list
// theirs, with the text of each, from `xs` to `2xl`.
export default function TriggerMenuSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {(["sm", "default", "xl"] as const).map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <Label htmlFor={`trigger-menu-size-${size}`}>{size}</Label>
          <Input
            id={`trigger-menu-size-${size}`}
            fullWidth
            placeholder="اكتب @"
            size={size}
            triggers={[{ char: "@", items: people }]}
            onSelect={outcome} // @outcome
          />
        </div>
      ))}
    </div>
  );
}
