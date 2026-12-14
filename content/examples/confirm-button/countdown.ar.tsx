"use client";

import { useState } from "react";

import { ConfirmButton } from "@/components/okui/confirm-button";

// Confirm starts a countdown instead of running the action. Cancel or Escape stops it, and Confirm
// runs it at once. `countdown` is true for three seconds, or a number of seconds.
export default function ConfirmButtonCountdownExample() {
  const [sent, setSent] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <ConfirmButton
        label="إرسال التقرير"
        prompt="إرسال التقرير؟"
        confirmLabel="إرسال"
        countdownLabel="الإرسال خلال"
        countdown={5}
        timeoutProgress
        doneLabel="تم الإرسال"
        onConfirm={() => setSent((count) => count + 1)}
      />
      <p className="text-sm text-muted-foreground">عدد مرات الإرسال: {sent}</p>
    </div>
  );
}
