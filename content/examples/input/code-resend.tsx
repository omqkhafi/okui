"use client";

import { useState } from "react";

import { CodeInput } from "@/components/okui/code-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputCodeResendExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState(1);
  return (
    <div className="flex flex-col items-start gap-2">
      <CodeInput
        onValueChange={outcome} // @outcome
        aria-label="Verification code"
        resendAfter={10}
        onResend={() => setSent((count) => count + 1)}
      />
      <output className="text-sm text-muted-foreground">{sent}</output>
    </div>
  );
}
