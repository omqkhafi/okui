"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { UndoToaster, useUndoToast, type UndoPolicy } from "@/components/okui/undo-toast";

type Task = { id: string; title: string };

const TASKS: Task[] = [
  { id: "1", title: "Review the pull request" },
  { id: "2", title: "Send the invoice" },
  { id: "3", title: "Book the venue" },
  { id: "4", title: "Update the changelog" },
];

// `batch` keeps one toast for everything that waits. `replace` keeps the earlier removal at once
// when a new one is made, so only the latest can be undone.
export default function UndoToastPolicyExample() {
  const [policy, setPolicy] = React.useState<UndoPolicy>("batch");
  const [tasks, setTasks] = React.useState(TASKS);
  const [committed, setCommitted] = React.useState<string[]>([]);
  const undo = useUndoToast<Task>({
    policy,
    onCommit: (entries) => {
      const gone = new Set(entries.map((entry) => entry.key));
      setTasks((current) => current.filter((task) => !gone.has(task.id)));
      setCommitted((current) => [...current, ...entries.map((entry) => entry.item.title)]);
    },
  });
  const visible = tasks.filter((task) => !undo.isPending(task.id));

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex gap-2">
        {(["batch", "replace"] as const).map((value) => (
          <Button
            key={value}
            size="sm"
            variant={policy === value ? "default" : "secondary"}
            aria-pressed={policy === value}
            onClick={() => setPolicy(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      {visible.map((task) => (
        <div
          key={task.id}
          className="flex items-center justify-between gap-3 rounded-(--ok-radius-surface) border border-border px-3 py-2 text-sm"
        >
          {task.title}
          <Button variant="ghost" size="sm" onClick={() => undo.push({ key: task.id, item: task })}>
            Done
          </Button>
        </div>
      ))}
      <p className="text-sm text-muted-foreground">
        {committed.length ? `Kept: ${committed.join(", ")}` : "Nothing has been kept yet."}
      </p>
      <UndoToaster controller={undo} />
    </div>
  );
}
