"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";

type Step = "idle" | "loading" | "success" | "error";

const STEPS: Step[] = ["idle", "loading", "success", "error"];
const LABEL: Record<Step, string> = {
  idle: "جاهز",
  loading: "جارٍ المزامنة",
  success: "تمت المزامنة",
  error: "فشلت",
};
const VARIANT = {
  idle: "secondary",
  loading: "info",
  success: "success",
  error: "destructive",
} as const;

// `contentKey` is the status. A new key rolls the old content out and the new in, the width follows,
// and a polite announcement says the new text once. The spinner is plain CSS.
export default function BadgeAnimatedExample() {
  const [step, setStep] = useState<Step>("idle");
  const next = STEPS[(STEPS.indexOf(step) + 1) % STEPS.length]!;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge animated contentKey={step} variant={VARIANT[step]} size="lg">
        {step === "loading" ? (
          <span aria-hidden="true" className="ok-spinner" data-icon="inline-start" />
        ) : step === "success" ? (
          <Icon icon={CheckCircleIcon} data-icon="inline-start" />
        ) : step === "error" ? (
          <Icon icon={AlertIcon} data-icon="inline-start" />
        ) : null}
        {LABEL[step]}
      </Badge>
      <Button variant="secondary" size="sm" onClick={() => setStep(next)}>
        الحالة التالية
      </Button>
    </div>
  );
}
