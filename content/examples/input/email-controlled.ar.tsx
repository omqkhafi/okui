"use client";

import { useState } from "react";

import { EmailInput } from "@/components/okui/email-input";

export default function InputEmailControlledExample() {
  const [email, setEmail] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <EmailInput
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
