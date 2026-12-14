"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const FOLDERS = [
  { name: "Trash", files: 3, hold: true, code: "holdToConfirm" },
  { name: "Drafts", files: 5, hold: 2000, code: "holdToConfirm={2000}" },
];

// Confirm fills while it is held and the action runs when it is full. Letting go early drains it.
// With the keyboard, hold Space or Enter. A screen reader's activation confirms at once.
export default function ConfirmButtonHoldExample() {
  const [emptied, setEmptied] = useState<string[]>([]);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Storage</CardTitle>
        <CardDescription>Press Confirm and keep holding.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {FOLDERS.map(({ name, files, hold, code }) => {
          const empty = emptied.includes(name);
          return (
            <div
              key={name}
              className="relative flex flex-wrap items-center justify-between gap-3 rounded-(--ok-radius-control) py-1.5 ps-3 pe-1.5 bg-muted/50"
            >
              {empty ? <Beam once tone="destructive" /> : null}
              <span className="flex flex-col">
                <span>
                  {name} · {empty ? 0 : files}
                  {empty ? (
                    <span className="ms-2 text-sm font-medium text-destructive">Deleted</span>
                  ) : null}
                </span>
                <code dir="ltr" className="text-xs text-muted-foreground">
                  {code}
                </code>
              </span>
              <ConfirmButton
                size="sm"
                variant="ghost"
                tone="destructive"
                holdToConfirm={hold}
                disabled={empty}
                label="Empty"
                prompt="Delete all?"
                confirmLabel="Delete"
                doneLabel="Deleted"
                onConfirm={async () => {
                  await wait(800);
                  setEmptied((list) => [...list, name]);
                }}
              />
            </div>
          );
        })}
        <p role="status" className="sr-only">
          {emptied.length ? `Deleted: ${emptied.join(", ")}` : ""}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button size="sm" variant="ghost" disabled={!emptied.length} onClick={() => setEmptied([])}>
          Start again
        </Button>
      </CardFooter>
    </Card>
  );
}
