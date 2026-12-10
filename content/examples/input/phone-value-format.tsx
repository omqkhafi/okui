"use client";

import { useState } from "react";

import { Label } from "@/components/okui/label";
import { PhoneInput } from "@/components/okui/phone-input";
import { Switch } from "@/components/okui/switch";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `valueFormat` names the form of the value, "national" or "e164". Set it from a variable when the
// choice is not fixed. The field starts again when it changes, so the value shown is of one form.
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
        With the country code
      </Label>
      <PhoneInput
        key={String(whole)}
        fullWidth
        aria-label="Phone"
        valueFormat={whole ? "e164" : "national"}
        onValueChange={outcome} // @outcome
        placeholder="50 000 0000"
      />
    </div>
  );
}
