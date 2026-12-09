"use client";

import { useState } from "react";

import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordConfirmExample() {
  const [password, setPassword] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <PasswordInput
        fullWidth
        aria-label="Password"
        placeholder="Password"
        value={password}
        onValueChange={setPassword}
      />
      <PasswordInput
        fullWidth
        aria-label="Repeat the password"
        placeholder="Repeat the password"
        matches={password}
      />
    </div>
  );
}
