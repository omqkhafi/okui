"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// `ok-slide` comes in from the side the step lies on. `data-flow="later"` is a step further along
// the line, so it arrives from the end; "earlier" arrives from the start. The utility flips both in
// RTL, so the card never has to ask which way the page reads. Switch the page direction
// in the settings to see it turn.
export default function FoundationMotionDirectionExample() {
  const [step, setStep] = useState(1);
  const [flow, setFlow] = useState<"later" | "earlier" | undefined>(undefined);
  const go = (next: number) => {
    setFlow(next > step ? "later" : "earlier");
    setStep(next);
  };
  return (
    <div className="flex w-full max-w-sm flex-col gap-4 overflow-hidden">
      <div
        key={step}
        data-flow={flow}
        className="ok-slide rounded-(--ok-radius-surface) border border-border-strong p-4 text-sm"
      >
        الخطوة {step} من 4
      </div>
      <div className="flex items-center justify-between gap-2">
        <Button variant="secondary" disabled={step === 1} onClick={() => go(step - 1)}>
          السابق
        </Button>
        <Button variant="secondary" disabled={step === 4} onClick={() => go(step + 1)}>
          التالي
        </Button>
      </div>
    </div>
  );
}
