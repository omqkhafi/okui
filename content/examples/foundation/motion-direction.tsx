"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

// `ok-slide` enters from the side the step lives on: `data-flow="later"` arrives from the inline
// end, `earlier` arrives from the inline start. Both mirror automatically in RTL through --ok-dir.
const steps = [
  { title: "Workspace", body: "Choose a name and default locale for the project." },
  { title: "Team", body: "Invite collaborators and set their starting roles." },
  { title: "Notifications", body: "Pick which status events send an email digest." },
  { title: "Review", body: "Confirm the details before creating the workspace." },
] as const;

export default function FoundationMotionDirectionExample() {
  const [step, setStep] = useState(0);
  const [flow, setFlow] = useState<"later" | "earlier" | undefined>(undefined);
  const go = (next: number) => {
    setFlow(next > step ? "later" : "earlier");
    setStep(next);
  };
  const current = steps[step] ?? steps[0];
  return (
    <div className="flex w-full max-w-sm flex-col overflow-hidden rounded-(--ok-radius-surface-lg) bg-card shadow-md">
      <div className="overflow-hidden p-5">
        <div key={step} data-flow={flow} className="ok-slide flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Step {step + 1} of {steps.length}
          </span>
          <p className="text-sm font-semibold text-foreground">{current.title}</p>
          <p className="text-sm text-muted-foreground">{current.body}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 bg-muted/50 px-5 py-3">
        <Button variant="ghost" size="sm" disabled={step === 0} onClick={() => go(step - 1)}>
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={step === steps.length - 1}
          onClick={() => go(step + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
