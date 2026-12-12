"use client";

import { useState } from "react";

import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordStrengthValueExample() {
  const outcome = useOutcome(); // @outcome
  const [strength, setStrength] = useState(0);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <PasswordInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="كلمة المرور"
        strength
        onStrengthChange={setStrength}
      />
      <output className="text-sm text-muted-foreground">{strength} / 4</output>
    </div>
  );
}
