"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceTitle,
} from "@/components/okui/trace";
import { SparklesIcon } from "@/lib/okui/icons/sparkles";

// `running` opens the row while the work goes on and closes it when it stops, so the reader sees
// the thought arrive and finds it folded when it is done. Press the row while it runs, and your
// choice stays from then on.
export default function TraceFollowExample() {
  const [running, setRunning] = useState(false);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Thinking</CardTitle>
        <CardDescription>The row follows the work until you press it.</CardDescription>
      </CardHeader>
      <CardContent>
        <Trace>
          <TraceItem>
            <TraceCollapsible running={running}>
              <TraceCollapsibleTrigger>
                <TraceLine status={running ? "running" : undefined}>
                  <TraceIcon icon={SparklesIcon} />
                  <TraceTitle>{running ? "Thinking" : "Thought"}</TraceTitle>
                  {running ? null : <TraceDescription>4s</TraceDescription>}
                </TraceLine>
              </TraceCollapsibleTrigger>
              <TraceCollapsibleContent>
                The question has two parts, so I answer the second first: it decides how the first
                one is read.
              </TraceCollapsibleContent>
            </TraceCollapsible>
          </TraceItem>
        </Trace>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={() => setRunning((value) => !value)}>
          {running ? "Finish" : "Start thinking"}
        </Button>
      </CardFooter>
    </Card>
  );
}
