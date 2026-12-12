"use client";

import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

// Typing `@` opens the people at the caret and narrows them as the name is typed. Enter or Tab
// inserts the highlighted one, with a space after it, and focus never leaves the field.
export default function TriggerMenuBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-sm">
      <TriggerMenu
        triggers={[{ char: "@", items: people }]}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput aria-label="الرسالة" fullWidth placeholder="اكتب @ للإشارة إلى أحد" />
      </TriggerMenu>
    </div>
  );
}
