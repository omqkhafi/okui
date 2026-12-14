"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const THREADS = [
  { id: 1, from: "Sara Haddad", subject: "Q3 budget review" },
  { id: 2, from: "Omar Saleh", subject: "Offsite dates" },
];

type Thread = (typeof THREADS)[number] & { change?: "added" | "removed" };

// `onUndo` adds Undo to the result, which stays longer so there is time to use it. The thread leaves
// when the result does, and comes back where it was if Undo is pressed first.
export default function ConfirmButtonUndoExample() {
  const [threads, setThreads] = useState<Thread[]>(THREADS);
  const [status, setStatus] = useState("");
  const mark = (id: number, change?: Thread["change"]) =>
    setThreads((list) => list.map((t) => (t.id === id ? { ...t, change } : t)));

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Inbox · {threads.filter((t) => t.change !== "removed").length}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {threads.map(({ id, from, subject, change }) => (
          <div
            key={id}
            className="relative flex flex-wrap items-center justify-between gap-3 rounded-(--ok-radius-control) py-1.5 ps-3 pe-1.5 bg-muted/50"
          >
            {change ? (
              <Beam key={change} once tone={change === "removed" ? "destructive" : "success"} />
            ) : null}
            <span className="flex min-w-0 flex-col">
              <span className={change === "removed" ? "line-through" : undefined}>{subject}</span>
              <span className="text-xs text-muted-foreground">
                {from}
                {change ? (
                  <span
                    className={`ms-2 font-medium ${change === "removed" ? "text-destructive" : "text-success"}`}
                  >
                    {change === "removed" ? "Archived" : "Restored"}
                  </span>
                ) : null}
              </span>
            </span>
            <ConfirmButton
              size="sm"
              variant="ghost"
              label="Archive"
              prompt="Archive it?"
              confirmLabel="Archive"
              doneLabel="Archived"
              onConfirm={async () => {
                await wait(800);
                mark(id, "removed");
                setStatus(`Archived: ${subject}`);
              }}
              onUndo={async () => {
                await wait(800);
                mark(id, "added");
                setStatus(`Restored: ${subject}`);
                setTimeout(() => mark(id), 2000);
              }}
              onStateChange={(state) => {
                if (state !== "idle") return;
                setThreads((list) => list.filter((t) => t.id !== id || t.change !== "removed"));
              }}
            />
          </div>
        ))}
        {threads.length === 0 ? (
          <div className="flex items-center justify-between gap-3 text-muted-foreground">
            Nothing left.
            <Button size="sm" variant="ghost" onClick={() => setThreads(THREADS)}>
              Start again
            </Button>
          </div>
        ) : null}
        <p role="status" className="sr-only">
          {status}
        </p>
      </CardContent>
    </Card>
  );
}
