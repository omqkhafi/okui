"use client";

import { useState } from "react";

import { Label } from "@/components/okui/label";
import { PhoneInput } from "@/components/okui/phone-input";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `valueFormat` يسمّي صيغة القيمة، "national" أو "e164". اضبطه من متغير حين لا يكون الاختيار ثابتًا.
// يبدأ الحقل من جديد عند تغييره، فتكون القيمة المعروضة من صيغة واحدة.
export default function InputPhoneValueFormatExample() {
  const [whole, setWhole] = useState(true);
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Label>
        <Switch
          checked={whole}
          onCheckedChange={(next) => {
            setWhole(next);
            outcome(""); // @outcome
          }}
        />
        مع مفتاح الدولة
      </Label>
      <PhoneInput
        key={String(whole)}
        fullWidth
        aria-label="الهاتف"
        valueFormat={whole ? "e164" : "national"}
        onValueChange={outcome} // @outcome
        placeholder="50 000 0000"
      />
    </div>
  );
}
