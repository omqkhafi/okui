"use client";

import { Label } from "@/components/okui/label";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

// `empty` keeps the list open when nothing matches, with its message. Without it the list closes,
// and typing on or deleting back opens it again.
export default function TriggerMenuEmptyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-empty">الرسالة</Label>
      <Textarea
        id="trigger-menu-empty"
        fullWidth
        placeholder="اكتب @ثثث"
        empty="لم نجد أحدًا"
        triggers={[{ char: "@", items: people }]}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}
