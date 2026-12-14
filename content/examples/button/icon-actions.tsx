"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { createScrollAreaController, ScrollArea } from "@/components/okui/scroll-area";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { EditIcon } from "@/lib/okui/icons/edit";
import { TrashIcon } from "@/lib/okui/icons/trash";

type Change = "added" | "edited" | "removed";
type File = { id: number; name: string; change?: Change };

// A change has a tint and a word: color is never the only sign.
const CHANGE: Record<Change, { word: string; row: string; tone: string }> = {
  added: { word: "Added", row: "bg-success/15", tone: "text-success" },
  edited: { word: "Renamed", row: "bg-warning/15", tone: "text-warning" },
  removed: { word: "Removed", row: "bg-destructive/15", tone: "text-destructive" },
};
const FILES: File[] = [
  { id: 0, name: "report-2026.pdf" },
  { id: 1, name: "budget.xlsx" },
  { id: 2, name: "plan.pdf" },
];
// Removed rows leave, and the rest lose their tint.
const settle = (list: File[]) =>
  list.filter((file) => file.change !== "removed").map(({ id, name }): File => ({ id, name }));

export default function ButtonIconActionsExample() {
  const [scroll] = useState(createScrollAreaController);
  const [files, setFiles] = useState(FILES);
  const [said, setSaid] = useState("");
  useEffect(() => {
    if (!files.some((file) => file.change)) return;
    const timer = setTimeout(() => setFiles(settle), 2000);
    return () => clearTimeout(timer);
  }, [files]);

  function act(target: File, change: Change) {
    setSaid(`${CHANGE[change].word}: ${target.name}`);
    setFiles((list) => {
      if (change === "added") {
        const id = Math.max(...list.map((file) => file.id)) + 1;
        const copy: File = { id, name: `copy-of ${target.name}`, change };
        return list.flatMap((file) => (file.id === target.id ? [file, copy] : [file]));
      }
      return list.map((file) =>
        file.id !== target.id
          ? file
          : { ...file, change, name: change === "edited" ? `v2-${file.name}` : file.name },
      );
    });
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Attachments</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea label="Attachments" controller={scroll} className="h-44">
          <ul className="flex flex-col gap-2">
            {files.map((file) => {
              const change = file.change ? CHANGE[file.change] : undefined;
              return (
                <li
                  key={file.id}
                  className={`flex items-center justify-between gap-2 rounded-(--ok-radius-control) py-1.5 ps-3 pe-1.5 text-sm transition-colors duration-700 motion-reduce:transition-none ${change?.row ?? "bg-muted/50"}`}
                >
                  <span className={`truncate ${file.change === "removed" ? "line-through" : ""}`}>
                    {file.name}
                  </span>
                  <span className="flex items-center gap-0.5">
                    {change ? (
                      <span className={`me-1 font-medium ${change.tone}`}>{change.word}</span>
                    ) : null}
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Duplicate ${file.name}`}
                      onClick={() => act(file, "added")}
                    >
                      <Icon icon={CopyIcon} />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Rename ${file.name}`}
                      onClick={() => act(file, "edited")}
                    >
                      <Icon icon={EditIcon} />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Delete ${file.name}`}
                      onClick={() => act(file, "removed")}
                    >
                      <Icon icon={TrashIcon} />
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        </ScrollArea>
        <p role="status" className="sr-only">
          {said}
        </p>
      </CardContent>
    </Card>
  );
}
