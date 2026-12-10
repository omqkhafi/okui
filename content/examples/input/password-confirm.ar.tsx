"use client";

import { useState } from "react";

import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordConfirmExample() {
  const outcome = useOutcome(); // @outcome
  const [password, setPassword] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <PasswordInput
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        value={password}
        onValueChange={setPassword}
      />
      <PasswordInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="أعد كتابة كلمة المرور"
        placeholder="أعد كتابة كلمة المرور"
        matches={password}
      />
    </div>
  );
}
