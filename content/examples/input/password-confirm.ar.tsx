"use client";

import { useState } from "react";

import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordConfirmExample() {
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
        fullWidth
        aria-label="أعد كتابة كلمة المرور"
        placeholder="أعد كتابة كلمة المرور"
        matches={password}
      />
    </div>
  );
}
