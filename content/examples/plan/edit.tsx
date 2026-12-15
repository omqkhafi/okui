"use client";

import * as React from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Plan, type PlanStep } from "@/components/okui/plan";

const START: PlanStep[] = [
  { id: "e0", title: "Read the login tests", status: "pending" },
  { id: "e1", title: "Find why the token is rejected", status: "pending" },
  { id: "e2", title: "Change the expiry check", status: "pending" },
  { id: "e3", title: "Run the test suite", status: "pending" },
  { id: "e4", title: "Open a pull request", status: "pending" },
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
        <CardTitle>A plan you edit and run</CardTitle>
        <CardDescription>
          Before it starts, move the steps that have not started or take some out. Run on the next
          step starts one step, and the bar fills as they finish.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Plan editable progress defaultOpen steps={steps} onStepsChange={setSteps} onRun={run} />
      </CardContent>
    </Card>
  );
}
