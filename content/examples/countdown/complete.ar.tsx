"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Countdown } from "@/components/okui/countdown";
import { useCountdown } from "@/hooks/okui/use-countdown";

// At zero the digits give way to a message, and `onComplete` runs once.
export default function CountdownCompleteExample() {
  const [finished, setFinished] = React.useState(0);
  const countdown = useCountdown({ duration: 5, onComplete: () => setFinished((n) => n + 1) });
  return (
    <div className="flex flex-col items-start gap-4">
      <Countdown
        controller={countdown}
        completeLabel="البث مباشر الآن"
        variant="success"
        label="يبدأ بعد"
      />
      <div className="flex items-center gap-3">
        <Button size="sm" variant="secondary" onClick={countdown.restart}>
          إعادة التشغيل
        </Button>
        <span className="text-sm text-muted-foreground">مرات الاكتمال: {finished}</span>
      </div>
    </div>
  );
}
