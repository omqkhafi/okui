"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card } from "@/components/okui/card";
import { Field, FieldLabel } from "@/components/okui/field";
import { InputGroup, InputGroupInput } from "@/components/okui/input";
import { Wave } from "@/components/okui/wave";

const STEPS = [
  { title: "Name your workspace", label: "Workspace name", start: "Studio Noor" },
  { title: "Invite your team", label: "Email", start: "sara@example.com" },
  { title: "All set", label: "", start: "" },
];

// The wave leaves from the button that was pressed: Next sends it out, Back draws it in again.
export default function WaveStepsExample() {
  const [step, setStep] = useState(0);
  const [back, setBack] = useState(false);
  const go = (to: number) => {
    setBack(to < step);
    setStep(to);
  };
  const [values, setValues] = useState(STEPS.map(({ start }) => start));
  const { title, label } = STEPS[step]!;

  return (
    <Card className="w-full max-w-sm py-0">
      <Wave screen={step} type="horizontal" tone="ocean" reverse={back}>
        <div className="flex min-h-64 flex-col gap-4 p-6">
          <div>
            <p className="text-sm text-muted-foreground">
              Step {step + 1} of {STEPS.length}
            </p>
            <p className="text-lg font-semibold">{title}</p>
          </div>
          {label ? (
            <Field>
              <FieldLabel>{label}</FieldLabel>
              <InputGroup variant="soft" fullWidth>
                <InputGroupInput
                  value={values[step]}
                  onChange={(event) => setValues(values.with(step, event.target.value))}
                />
              </InputGroup>
            </Field>
          ) : (
            <p>Your workspace is ready.</p>
          )}
          <div className="mt-auto flex justify-between gap-2">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => go(step - 1)}>
                Back
              </Button>
            ) : (
              <span />
            )}
            <Button onClick={() => go((step + 1) % STEPS.length)}>
              {step === STEPS.length - 1 ? "Start over" : "Next"}
            </Button>
          </div>
        </div>
      </Wave>
    </Card>
  );
}
