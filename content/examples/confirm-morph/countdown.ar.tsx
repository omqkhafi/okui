"use client";

import { useState } from "react";

import { ConfirmMorph } from "@/components/okui/confirm-morph";

// Confirm starts a countdown instead of running the action. Cancel or Escape stops it, and Confirm
// runs it at once. `countdown` is true for three seconds, or a number of seconds.
export default function ConfirmMorphCountdownExample() {
  const [sent, setSent] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <ConfirmMorph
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
