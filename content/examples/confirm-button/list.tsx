"use client";

import { useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const FILES = ["report.pdf", "budget.xlsx", "notes.md"];

type Row = { name: string; change?: "added" | "removed" };

// Right where the button is, with no dialog in the way. The row says what happened to it, then
// leaves, and `reserve` keeps the width of the row's end steady while it asks.
export default function ConfirmButtonListExample() {
  const [files, setFiles] = useState<Row[]>(FILES.map((name) => ({ name })));
  const [status, setStatus] = useState("");

  const remove = async (name: string) => {
    await wait(600);
    setFiles((list) => list.map((f) => (f.name === name ? { name, change: "removed" } : f)));
    setStatus(`Removed: ${name}`);
    setTimeout(() => setFiles((list) => list.filter((f) => f.name !== name)), 1600);
  };
  const restore = () => {
    setFiles(FILES.map((name) => ({ name, change: "added" })));
    setStatus("The files are back.");
    setTimeout(() => setFiles(FILES.map((name) => ({ name }))), 2000);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Files</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {files.map(({ name, change }) => (
          <div
            key={name}
            className="relative flex min-h-10 items-center justify-between gap-3 rounded-(--ok-radius-control) py-1.5 ps-3 pe-1.5 bg-muted/50"
          >
            {change ? (
              <Beam key={change} once tone={change === "removed" ? "destructive" : "success"} />
            ) : null}
            <span className={change === "removed" ? "line-through" : undefined}>{name}</span>
            {change === "removed" ? (
              <span className="pe-2 text-sm font-medium text-destructive">Removed</span>
            ) : change === "added" ? (
              <span className="pe-2 text-sm font-medium text-success">Restored</span>
            ) : (
              <ConfirmButton
                reserve
                size="sm"
                variant="ghost"
                tone="destructive"
                label="Remove"
                prompt="Remove it?"
                confirmLabel="Remove"
                resultTimeout={0}
                onConfirm={() => remove(name)}
              />
            )}
          </div>
        ))}
        {files.length === 0 ? (
          <div className="flex items-center justify-between gap-3 text-muted-foreground">
            No files.
            <Button size="sm" variant="ghost" onClick={restore}>
              Restore them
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
