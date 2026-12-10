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

// `variant` is set once on the TriggerMenu and draws both the field and the list that opens from it,
// as it does on every field: `outline` is the edge and a light fill, `soft` a fill with no edge,
// and `bare` the text alone. `focusRing` adds the soft halo while the field has the keyboard focus.
export default function TriggerMenuVariantsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {(["outline", "soft", "bare"] as const).map((variant) => (
        <div key={variant} className="flex flex-col gap-2">
          <Label htmlFor={`trigger-menu-${variant}`}>{variant}</Label>
          <TriggerMenu
            variant={variant}
            focusRing={variant === "soft"}
            triggers={[{ char: "@", items: people }]}
            onSelect={outcome} // @outcome
          >
            <TriggerMenuInput id={`trigger-menu-${variant}`} fullWidth placeholder="اكتب @" />
          </TriggerMenu>
        </div>
      ))}
    </div>
  );
}
