"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Plan, type PlanStatus, type PlanStep } from "@/components/okui/plan";

const TITLES = [
  "Read the login tests",
  "Find why the token is rejected",
  "Change the expiry check",
  "Run the test suite",
  "Open a pull request",
];

const stepsAt = (position: number): PlanStep[] =>
  TITLES.map((title, index) => ({
    id: `step-${index}`,
    title,
    status: (index < position ? "done" : index === position ? "running" : "pending") as PlanStatus,
  }));

// Send the whole list again, with the same ids, as the states change. The plan is open while work remains and folds when every step is done.
export default function PlanOverviewExample() {
  // -1: not started, so every step waits. TITLES.length: all done.
  const [position, setPosition] = useState(-1);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function start() {
    clearInterval(timer.current);
    setPosition(0);
    let at = 0;
    timer.current = setInterval(() => {
      at += 1;
      setPosition(at);
      if (at >= TITLES.length) clearInterval(timer.current);
    }, 1100);
  }

  const busy = position >= 0 && position < TITLES.length;
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A plan that runs</CardTitle>
        <CardDescription>
          Start it: the plan is shown with every step waiting, each takes its turn, and it folds
          when all are done.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Plan
          description="Fix the failing login test and open a pull request."
          steps={stepsAt(position)}
        />
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={start} disabled={busy}>
          {busy ? "Working…" : position < 0 ? "Start" : "Start again"}
        </Button>
      </CardFooter>
    </Card>
  );
}
