"use client";

import { Label } from "@/components/okui/label";
import { TriggerMenu, TriggerMenuInput } from "@/components/okui/trigger-menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const people = [
  { value: "ahmad", label: "أحمد الغامدي" },
  { value: "eman", label: "إيمان العتيبي" },
  { value: "khalid", label: "خالد المطيري" },
  { value: "noura", label: "نورة السبيعي" },
  { value: "abdullah", label: "عبدالله الحربي" },
];

// `multiline={false}` makes the field an Input, a combobox that says whether it is expanded.
// Enter often submits a form in one line, so nothing is highlighted until an arrow key moves
// there (`autoHighlight={false}`), and the arrows stop at the ends of the list (`loop={false}`).
export default function TriggerMenuSingleLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-line">المهمة</Label>
      <TriggerMenu
        triggers={[{ char: "@", items: people }]}
        autoHighlight={false}
        loop={false}
        onSelect={outcome} // @outcome
      >
        <TriggerMenuInput
          id="trigger-menu-line"
          multiline={false}
          fullWidth
          placeholder="اكتب @ لإسناد المهمة"
        />
      </TriggerMenu>
    </div>
  );
}
