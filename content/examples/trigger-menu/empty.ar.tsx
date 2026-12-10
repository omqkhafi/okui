"use client";

import { Label } from "@/components/okui/label";
import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuList,
} from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

// Rendering a `TriggerMenuEmpty` keeps the list open when nothing matches, with its message.
// Without one the list closes, and typing on or deleting back opens it again.
export default function TriggerMenuEmptyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-empty">الرسالة</Label>
      <TriggerMenu
        triggers={[{ char: "@", items: people }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput id="trigger-menu-empty" fullWidth placeholder="اكتب @ثثث" />
        <TriggerMenuContent>
          <TriggerMenuEmpty>لم نجد أحدًا</TriggerMenuEmpty>
          <TriggerMenuList />
        </TriggerMenuContent>
      </TriggerMenu>
    </div>
  );
}
