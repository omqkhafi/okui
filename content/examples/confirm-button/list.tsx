"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { ConfirmButton } from "@/components/okui/confirm-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const FILES = ["report.pdf", "budget.xlsx", "notes.md"];

// Right where the button is, with no dialog in the way. A row that is removed takes its control
// with it, and `reserve` keeps the width of the row's end steady while it asks.
export default function ConfirmButtonListExample() {
  const [files, setFiles] = useState(FILES);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Files</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {files.map((file) => (
          <div
            key={file}
            className="flex items-center justify-between gap-3 rounded-(--ok-radius-control) bg-muted/50 py-1.5 ps-3 pe-1.5"
          >
            <span>{file}</span>
            <ConfirmButton
              reserve
              size="sm"
              variant="ghost"
              tone="destructive"
              label="Remove"
              prompt="Remove it?"
              confirmLabel="Remove"
              resultTimeout={0}
              onConfirm={async () => {
                await wait(600);
                setFiles((current) => current.filter((name) => name !== file));
              }}
            />
          </div>
        ))}
        {files.length === 0 ? (
          <div className="flex items-center justify-between gap-3 text-muted-foreground">
            No files.
            <Button size="sm" variant="ghost" onClick={() => setFiles(FILES)}>
              Restore them
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
