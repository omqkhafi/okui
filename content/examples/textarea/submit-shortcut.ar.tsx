"use client";

import { useState } from "react";

import { Textarea } from "@/components/okui/textarea";

export default function TextareaSubmitShortcutExample() {
  const [sent, setSent] = useState<string>();
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Textarea
        fullWidth
        aria-label="الرسالة"
        placeholder="اضغط Ctrl أو Command + Enter للإرسال"
        submitShortcut="mod+enter"
        onSubmit={(value) => setSent(value)}
      />
      <p className="text-sm text-muted-foreground">{sent ? `أُرسل: ${sent}` : "لم يُرسل شيء بعد"}</p>
    </div>
  );
}
