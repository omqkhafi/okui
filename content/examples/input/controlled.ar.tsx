"use client";

import { useState } from "react";

import { Input } from "@/components/okui/input";

export default function InputControlledExample() {
  const [value, setValue] = useState("");
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input
        fullWidth
        aria-label="الاسم"
        placeholder="الاسم"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <p className="text-sm text-muted-foreground">كتبتَ: {value || "لا شيء بعد"}</p>
    </div>
  );
}
