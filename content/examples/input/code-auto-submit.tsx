"use client";

import { useState } from "react";

import { CodeInput } from "@/components/okui/code-input";

export default function InputCodeAutoSubmitExample() {
  const [sent, setSent] = useState("");
  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(String(new FormData(event.currentTarget).get("code")));
      }}
    >
      <CodeInput aria-label="Verification code" name="code" required autoSubmit />
      <output dir="ltr" className="text-sm text-muted-foreground">
        {sent ? `Sent: ${sent}` : "…"}
      </output>
    </form>
  );
}
