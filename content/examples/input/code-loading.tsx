"use client";

import { useState } from "react";

import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeLoadingExample() {
  const [state, setState] = useState<"idle" | "checking" | "done">("idle");
  return (
    <CodeInput
      aria-label="Verification code"
      loading={state === "checking"}
      success={state === "done"}
      onValueChange={() => setState("idle")}
      onComplete={() => {
        setState("checking");
        setTimeout(() => setState("done"), 1500);
      }}
    />
  );
}
