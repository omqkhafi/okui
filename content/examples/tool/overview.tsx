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
import { Tool, type ToolState } from "@/components/okui/tool";

const INPUT = { query: "refund policy", limit: 2 };
const OUTPUT = [
  { title: "Refund policy", path: "help/refunds.md" },
  { title: "Returns and exchanges", path: "help/returns.md" },
];

// Tell the line where the call stands with `state`, and give what you have: `input` first, then `output` or `error`. It does not run anything.
export default function ToolOverviewExample() {
  const [state, setState] = useState<ToolState | undefined>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function run() {
    clearTimeout(timer.current);
    setState("pending");
    timer.current = setTimeout(() => {
      setState("running");
      timer.current = setTimeout(() => setState("done"), 2200);
    }, 700);
  }

  const busy = state === "pending" || state === "running";
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A tool call</CardTitle>
        <CardDescription>
          Run it: the line opens while it runs and folds when it is done. Open it again to read what
          went in and what came back.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {state ? (
          <Tool
            name="search_help"
            state={state}
            description={state === "done" ? "0.4 s" : undefined}
            input={state === "pending" ? undefined : INPUT}
            output={state === "done" ? OUTPUT : undefined}
          />
        ) : null}
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={run} disabled={busy}>
          {busy ? "Running…" : state ? "Run again" : "Run"}
        </Button>
      </CardFooter>
    </Card>
  );
}
