"use client";

import { Button } from "@/components/okui/button";
import { Countdown } from "@/components/okui/countdown";
import { useCountdown } from "@/hooks/okui/use-countdown";

// With `overtime` it does not stop at zero: it says it is overdue and counts the time since.
export default function CountdownOvertimeExample() {
  const countdown = useCountdown({ duration: 4, overtime: true });
  return (
    <div className="flex flex-col items-start gap-4">
      <Countdown
        controller={countdown}
        format="clock"
        units={["minutes", "seconds"]}
        label="موعد المهمة بعد"
      />
      <Button size="sm" variant="secondary" onClick={countdown.restart}>
        إعادة التشغيل
      </Button>
    </div>
  );
}
