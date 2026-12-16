// SPDX-License-Identifier: Apache-2.0
"use client";

import { useState } from "react";

import { Badge } from "@/components/okui/badge";
import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";

const STEPS = ["idle", "loading", "success", "error"] as const;
type Step = (typeof STEPS)[number];

const VARIANT = {
  idle: "secondary",
  loading: "info",
  success: "success",
  error: "destructive",
} as const;
const LABEL: Record<Step, string> = {
  idle: "Ready",
  loading: "Syncing",
  success: "Synced",
  error: "Failed",
};

function Content({ step }: { step: Step }) {
  return (
    <>
      {step === "loading" ? (
        <span aria-hidden="true" className="ok-spinner" data-icon="inline-start" />
      ) : step === "success" ? (
        <Icon icon={CheckCircleIcon} data-icon="inline-start" />
      ) : step === "error" ? (
        <Icon icon={AlertIcon} data-icon="inline-start" />
      ) : null}
      {LABEL[step]}
    </>
  );
}

// Animated badges for the browser specs. It is a fixture, not a demo.
export function Fixtures() {
  const [step, setStep] = useState<Step>("idle");
  const [renders, setRenders] = useState(0);
  const [arabic, setArabic] = useState<"ready" | "done">("ready");

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold">Animated Badge fixtures</h1>

      <section aria-label="Status" className="flex flex-wrap items-center gap-3">
        <Badge
          animated
          contentKey={step}
          variant={VARIANT[step]}
          size="lg"
          data-testid="status-badge"
        >
          <Content step={step} />
        </Badge>
        <Badge animated contentKey="static-key" variant="secondary" data-testid="steady-badge">
          Steady {renders}
        </Badge>
        <Badge variant="secondary" data-testid="plain-badge">
          Plain {step}
        </Badge>
        <Badge
          animated
          contentKey={arabic}
          variant="secondary"
          lang="ar"
          data-testid="arabic-badge"
        >
          {arabic === "ready" ? "جاهز" : "مكتمل"}
        </Badge>
      </section>

      <section aria-label="Controls" className="flex flex-wrap items-center gap-3">
        {STEPS.map((next) => (
          <Button key={next} variant="secondary" size="sm" onClick={() => setStep(next)}>
            Set {next}
          </Button>
        ))}
        <Button variant="secondary" size="sm" onClick={() => setRenders((n) => n + 1)}>
          Rerender
        </Button>
        <Button variant="secondary" size="sm" onClick={() => setArabic("done")}>
          Arabic done
        </Button>
      </section>
    </main>
  );
}
