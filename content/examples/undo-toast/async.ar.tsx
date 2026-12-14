"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Label } from "@/components/okui/label";
import { Switch } from "@/components/okui/switch";
import { UndoToaster, useUndoToast } from "@/components/okui/undo-toast";

type Project = { id: string; name: string };

const PROJECTS: Project[] = [
  { id: "1", name: "نورثويند" },
  { id: "2", name: "كونتوسو" },
  { id: "3", name: "فابريكام" },
];

const server = (ms: number, fail: boolean) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error("offline")) : resolve()), ms),
  );

// onUndo and onCommit can return a promise. While Undo runs its button shows a spinner. If it
// rejects, the rows stay removed, the toast says so and the time starts again. If the commit
// rejects, the rows come back and the toast says that instead, with Try again.
export default function UndoToastAsyncExample() {
  const [projects, setProjects] = React.useState(PROJECTS);
  const [failUndo, setFailUndo] = React.useState(false);
  const [failCommit, setFailCommit] = React.useState(false);
  const flags = React.useRef({ failUndo, failCommit });
  React.useEffect(() => {
    flags.current = { failUndo, failCommit };
  }, [failUndo, failCommit]);

  const undo = useUndoToast<Project>({
    duration: 5000,
    onUndo: () => server(1200, flags.current.failUndo),
    onCommit: async (entries) => {
      await server(800, flags.current.failCommit);
      const gone = new Set(entries.map((entry) => entry.key));
      setProjects((current) => current.filter((project) => !gone.has(project.id)));
    },
  });
  const visible = projects.filter((project) => !undo.isPending(project.id));

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Label>
          <Switch checked={failUndo} onCheckedChange={setFailUndo} />
          فشل التراجع
        </Label>
        <Label>
          <Switch checked={failCommit} onCheckedChange={setFailCommit} />
          فشل التنفيذ
        </Label>
      </div>
      {visible.length === 0 ? (
        <Button
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={() => setProjects(PROJECTS)}
        >
          إعادة التعيين
        </Button>
      ) : (
        visible.map((project) => (
          <div
            key={project.id}
            className="flex items-center justify-between gap-3 rounded-(--ok-radius-surface) border border-border px-3 py-2 text-sm"
          >
            {project.name}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => undo.push({ key: project.id, item: project })}
            >
              حذف
            </Button>
          </div>
        ))
      )}
      <UndoToaster controller={undo} />
    </div>
  );
}
