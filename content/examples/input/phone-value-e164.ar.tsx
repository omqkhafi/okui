"use client";

import { useState } from "react";

import { PhoneInput } from "@/components/okui/phone-input";

export default function InputPhoneValueE164Example() {
  const [value, setValue] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <PhoneInput
        fullWidth
        aria-label="الهاتف"
        valueFormat="e164"
        onValueChange={setValue}
        placeholder="50 000 0000"
      />
      <output dir="ltr" className="text-sm text-muted-foreground">
        {value || "…"}
      </output>
    </div>
  );
}
