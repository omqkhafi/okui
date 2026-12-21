"use client";

import { useState } from "react";

import {
  PasswordField,
  PasswordFieldInput,
  PasswordFieldStrength,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordStrengthValueExample() {
  const outcome = useOutcome(); // @outcome
  const [strength, setStrength] = useState(0);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
        onStrengthChange={setStrength}
      >
        <PasswordFieldInput aria-label="كلمة المرور" />
        <PasswordFieldToggle />
        <PasswordFieldStrength />
      </PasswordField>
      <output className="text-sm text-muted-foreground">{strength} / 4</output>
    </div>
  );
}
