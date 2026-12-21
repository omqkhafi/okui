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

// `triggers` on an Input makes it a combobox that says whether the list is open.
// Enter often submits a form in one line, so nothing is highlighted until an arrow key moves
// there (`autoHighlight={false}`), and the arrows stop at the ends of the list (`loop={false}`).
export default function TriggerMenuSingleLineExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="trigger-menu-line">المهمة</Label>
      <Input
        id="trigger-menu-line"
        fullWidth
        placeholder="اكتب @ لإسناد المهمة"
        triggers={[{ char: "@", items: people }]}
        autoHighlight={false}
        loop={false}
        onSelect={outcome} // @outcome
      />
    </div>
  );
}
