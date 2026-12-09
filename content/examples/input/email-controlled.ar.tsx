"use client";

import { useState } from "react";

import { InputEmail } from "@/components/okui/input";

export default function InputEmailControlledExample() {
  const [email, setEmail] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <InputEmail
        fullWidth
        aria-label="البريد الإلكتروني"
        placeholder="name@example.com"
        value={email}
        onValueChange={setEmail}
      />
      <p className="text-sm text-muted-foreground" dir="auto">
        {email || "—"}
      </p>
    </div>
  );
}
