"use client";

import * as React from "react";

import { AgentStatus, type AgentPhase } from "@/components/okui/agent-status";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

// تشغيل مصطنع. المرحلة والساعة والتكلفة منك: الحبّة تعرضها فقط.
const STEPS: { phase: AgentPhase; label: string; after: number }[] = [
  { phase: "thinking", label: "يقرأ الطلب", after: 3000 },
  { phase: "working", label: "يعدّل src/app.ts", after: 4000 },
  { phase: "waiting", label: "يحتاج قرارًا", after: 4000 },
  { phase: "done", label: "تغيّرت ثلاثة ملفات", after: 0 },
];

export default function AgentStatusRunExample() {
  const [step, setStep] = React.useState(-1);
  const [paused, setPaused] = React.useState(false);
  const [startedAt, setStartedAt] = React.useState<number>();
  const [endedAt, setEndedAt] = React.useState<number>();
  const current = STEPS[step];

  React.useEffect(() => {
    if (!current || paused || current.after === 0) return;
    const timer = window.setTimeout(() => {
      const next = step + 1;
      if (STEPS[next]?.phase === "done") setEndedAt(Date.now());
      setStep(next);
    }, current.after);
    return () => window.clearTimeout(timer);
  }, [current, paused, step]);

  const start = () => {
    setStartedAt(Date.now());
    setEndedAt(undefined);
    setPaused(false);
    setStep(0);
  };
  const phase: AgentPhase = !current ? "idle" : paused ? "paused" : current.phase;
  const done = current?.phase === "done";

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>تشغيل</CardTitle>
        <CardDescription>
          تعدّ الساعة ما دام يعمل وتقف حين ينتهي. الإيقاف يوقف التشغيل مؤقتًا، والاستئناف يكمله.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AgentStatus
          phase={phase}
          label={current?.label}
          startedAt={startedAt}
          endedAt={endedAt}
          cost={startedAt ? 0.042 : undefined}
          budget={0.05}
          tokens={startedAt ? 18400 : undefined}
          onStop={() => setPaused(true)}
          onResume={() => setPaused(false)}
        />
      </CardContent>
      <CardFooter>
        <Button variant="ghost" agentConfirm={false} onClick={start}>
          {step < 0 || done ? "ابدأ تشغيلًا" : "أعد البدء"}
        </Button>
      </CardFooter>
    </Card>
  );
}
