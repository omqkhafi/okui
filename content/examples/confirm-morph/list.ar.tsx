"use client";

import { useState } from "react";

import { ConfirmMorph } from "@/components/okui/confirm-morph";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const FILES = ["التقرير.pdf", "الميزانية.xlsx", "ملاحظات.md"];

// Right where the button is, with no dialog in the way. A row that is removed takes its control
// with it, and `reserve` keeps the width of the row's end steady while it asks.
export default function ConfirmMorphListExample() {
  const [files, setFiles] = useState(FILES);

  return (
    <ul className="w-md max-w-full divide-y divide-border rounded-(--ok-radius-surface) border border-border text-sm">
      {files.map((file) => (
        <li key={file} className="flex items-center justify-between gap-3 px-3 py-2">
          <span>{file}</span>
          <ConfirmMorph
            reserve
            size="sm"
            variant="ghost"
            tone="destructive"
            label="إزالة"
            prompt="إزالته؟"
            confirmLabel="إزالة"
            resultTimeout={0}
            onConfirm={async () => {
              await wait(600);
              setFiles((current) => current.filter((name) => name !== file));
            }}
          />
        </li>
      ))}
      {files.length === 0 ? (
        <li className="px-3 py-2 text-muted-foreground">
          لا توجد ملفات.{" "}
          <button type="button" className="underline" onClick={() => setFiles(FILES)}>
            استعادتها
          </button>
        </li>
      ) : null}
    </ul>
  );
}
