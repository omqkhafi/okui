"use client";

import { useState } from "react";

import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function TextareaSubmitShortcutExample() {
  const outcome = useOutcome(); // @outcome
  const [sent, setSent] = useState<string>();
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="الرسالة"
        placeholder="اضغط Ctrl أو Command + Enter للإرسال"
        submitShortcut="mod+enter"
        onSubmit={(value: string) => setSent(value)}
      />
      <p className="text-sm text-muted-foreground">{sent ? `أُرسل: ${sent}` : "لم يُرسل شيء بعد"}</p>
    </div>
  );
}
