"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { UndoToaster, useUndoToast } from "@/components/okui/undo-toast";

type File = { id: string; name: string };

const FILES: File[] = [
  { id: "1", name: "Q3 report.pdf" },
  { id: "2", name: "Roadmap.docx" },
  { id: "3", name: "Budget.xlsx" },
  { id: "4", name: "Brand guide.pdf" },
];

// A removal only hides the row. The data changes in onCommit, when the time is up, so Undo has
// nothing to reverse: the row was never gone, and it comes back where it was.
export default function UndoToastBasicExample() {
  const [files, setFiles] = React.useState(FILES);
  const [note, setNote] = React.useState("Nothing has been deleted yet.");
  const undo = useUndoToast<File>({
    onCommit: (entries) => {
      const gone = new Set(entries.map((entry) => entry.key));
      setFiles((current) => current.filter((file) => !gone.has(file.id)));
      setNote(`Deleted for real: ${entries.map((entry) => entry.item.name).join(", ")}`);
    },
  });
  const visible = files.filter((file) => !undo.isPending(file.id));

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      {visible.length === 0 ? (
        <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
          No files left.
          <Button variant="secondary" size="sm" onClick={() => setFiles(FILES)}>
            Reset
          </Button>
        </div>
      ) : (
        visible.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between gap-3 rounded-(--ok-radius-surface) border border-border px-3 py-2 text-sm"
          >
            {file.name}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => undo.push({ key: file.id, item: file })}
            >
              Delete
            </Button>
          </div>
        ))
      )}
      <p className="text-sm text-muted-foreground">{note}</p>
      <UndoToaster controller={undo} />
    </div>
  );
}
