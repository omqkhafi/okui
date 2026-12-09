"use client";

import { useState } from "react";

import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeCompleteExample() {
  const [code, setCode] = useState("");
  return (
    <div className="flex flex-col items-start gap-2">
      <CodeInput aria-label="Verification code" onComplete={setCode} />
      <output dir="ltr" className="text-sm text-muted-foreground">
        {code || "…"}
      </output>
    </div>
  );
}
