"use client";

import * as React from "react";

import { Activity, type ActivityEntry } from "@/components/okui/activity";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

const FILES = ["src/app.ts", "src/lib/db.ts", "README.md", "tests/app.test.ts"];
const KINDS = ["read", "write", "search", "command"] as const;

export default function ActivityLiveExample() {
  const [entries, setEntries] = React.useState<ActivityEntry[]>([]);
  const [started] = React.useState(() => Date.now());

  const add = () =>
    setEntries((list) => {
      const n = list.length;
      // The last line finishes when the next one starts.
      const done = list.map((item) =>
        item.status === "running" ? { ...item, status: "done" as const, duration: 1.4 } : item,
      );
      return [
        ...done,
        {
          id: String(n),
          kind: KINDS[n % KINDS.length] ?? "read",
          target: FILES[n % FILES.length] ?? "",
          at: Date.now(),
          status: "running" as const,
        },
      ];
    });

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>A live run</CardTitle>
        <CardDescription>
          A line added while someone reads is announced, and the running one shimmers until it ends.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Activity entries={entries} startedAt={started} />
      </CardContent>
      <CardFooter>
        <Button variant="ghost" agentConfirm={false} onClick={add}>
          Add an action
        </Button>
      </CardFooter>
    </Card>
  );
}
