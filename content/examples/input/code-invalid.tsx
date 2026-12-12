"use client";

import { useState } from "react";

import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeInvalidExample() {
  const [error, setError] = useState<string | undefined>();
  return (
    <CodeInput
      aria-label="Verification code"
      error={error}
      onValueChange={() => setError(undefined)}
      onComplete={(code) =>
        setError(code === "123456" ? undefined : "That code is not right. Try 123456.")
      }
    />
  );
}
