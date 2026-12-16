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

// `variant` تُضبط مرة واحدة على TriggerMenu وترسم الحقل: `soft` تعبئة بلا حدّ، و`bare` النص
// وحده. والقائمة التي تنفتح منه هي سطح التراكب نفسه في الحالتين. و`focusRing` تضيف الهالة
// الناعمة والحقل في تركيز لوحة المفاتيح.
export default function TriggerMenuVariantsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      {(["soft", "bare"] as const).map((variant) => (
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
