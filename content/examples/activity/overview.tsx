"use client";

import * as React from "react";

import { Activity, type ActivityEntry } from "@/components/okui/activity";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";

const START = Date.UTC(2026, 11, 15, 9, 0, 0);

const INITIAL: ActivityEntry[] = [
  { id: "1", kind: "search", target: "refresh token", at: START + 2000, duration: 0.8 },
  { id: "2", kind: "read", target: "src/auth/session.ts", at: START + 4000, duration: 0.1 },
  {
    id: "3",
    kind: "write",
    target: "src/auth/session.ts",
    at: START + 9000,
    duration: 0.3,
    reversible: true,
    detail: <p className="px-2 py-1 text-muted-foreground">'4 lines changed'</p>,
  },
  {
    id: "4",
    kind: "command",
    target: "bun test auth",
    at: START + 12000,
    duration: 6.4,
    status: "error",
    detail: <p className="px-2 py-1 text-destructive">'3 tests failed: auth.test.ts:42'</p>,
  },
  {
    id: "5",
    kind: "network",
    target: "https://registry.npmjs.org/jose",
    at: START + 20000,
    duration: 1.2,
  },
  { id: "6", kind: "command", target: "rm -rf dist", at: START + 22000, status: "denied" },
  {
    id: "7",
    kind: "write",
    target: "package.json",
    at: START + 24000,
    duration: 0.2,
    reversible: true,
  },
];

export default function ActivityOverviewExample() {
  const [entries, setEntries] = React.useState(INITIAL);
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>A run, afterwards</CardTitle>
        <CardDescription>
          Read what happened, filter to the writes or to what failed, and take back what can be
          taken back.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Activity
          entries={entries}
          startedAt={START}
          onUndo={(entry) =>
            setEntries((list) =>
              list.map((item) => (item.id === entry.id ? { ...item, status: "undone" } : item)),
            )
          }
        />
      </CardContent>
    </Card>
  );
}
