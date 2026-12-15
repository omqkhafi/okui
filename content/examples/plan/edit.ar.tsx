"use client";

import * as React from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Plan, type PlanStep } from "@/components/okui/plan";

const START: PlanStep[] = [
  { id: "e0", title: "اقرأ اختبارات الدخول", status: "pending" },
  { id: "e1", title: "جد سبب رفض الرمز", status: "pending" },
  { id: "e2", title: "غيّر فحص انتهاء الصلاحية", status: "pending" },
  { id: "e3", title: "شغّل مجموعة الاختبارات", status: "pending" },
  { id: "e4", title: "افتح طلب دمج", status: "pending" },
];

// The plan is yours: edits and runs come back as callbacks, and you send the list again.
export default function PlanEditExample() {
  const [steps, setSteps] = React.useState(START);
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const run = (step: PlanStep) => {
    setSteps((list) =>
      list.map((item) => (item.id === step.id ? { ...item, status: "running" } : item)),
    );
    timers.current.push(
      window.setTimeout(() => {
        setSteps((list) =>
          list.map((item) => (item.id === step.id ? { ...item, status: "done" } : item)),
        );
      }, 1800),
    );
  };

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>خطة تحرّرها وتشغّلها</CardTitle>
        <CardDescription>
          قبل أن تبدأ، انقل الخطوات التي لم تبدأ أو أزل منها. زر التشغيل على الخطوة التالية يبدأ
          خطوة واحدة، والشريط يملأ مع ما يتم.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Plan editable progress defaultOpen steps={steps} onStepsChange={setSteps} onRun={run} />
      </CardContent>
    </Card>
  );
}
