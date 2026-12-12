"use client";

import { useState } from "react";

import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeInvalidExample() {
  const [error, setError] = useState<string | undefined>();
  return (
    <CodeInput
      aria-label="رمز التحقق"
      error={error}
      onValueChange={() => setError(undefined)}
      onComplete={(code) => setError(code === "123456" ? undefined : "الرمز غير صحيح. جرّب 123456.")}
    />
  );
}
