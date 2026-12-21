"use client";

import { useState } from "react";

import { PasswordField } from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordConfirmExample() {
  const outcome = useOutcome(); // @outcome
  const [password, setPassword] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <PasswordField
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        value={password}
        onValueChange={setPassword}
      />
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="أعد كتابة كلمة المرور"
        placeholder="أعد كتابة كلمة المرور"
        matches={password}
      />
    </div>
  );
}
