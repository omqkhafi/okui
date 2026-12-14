import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  createConfirm,
  Dialog,
  DialogAction,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/okui/dialog";

const initial = ["أكمي", "غلوبكس", "إنيتك"];

// `createConfirm` makes a function that asks and resolves `true` for the action with `value="confirm"`. One dialog with `alert`, connected through its controller, serves every row.
export default function DialogAlertConfirmExample() {
  const outcome = useOutcome(); // @outcome
  const [confirm] = React.useState(() => createConfirm<{ name: string }>());
  const [projects, setProjects] = React.useState(initial);
  const reset = React.useRef<HTMLButtonElement>(null);

  async function remove(name: string) {
    const yes = await confirm({ name });
    outcome(yes); // @outcome
    if (!yes) return;
    setProjects((list) => list.filter((project) => project !== name));
    // The row that held focus is gone, so focus goes to a button that is still there.
    reset.current?.focus();
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul
        aria-label="المشاريع"
        className="flex flex-col divide-y divide-border rounded-(--ok-radius-surface) border border-border"
      >
        {projects.map((name) => (
          <li key={name} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="flex-1">{name}</span>
            <Button
              variant="ghost"
              size="sm"
              aria-label={`حذف ${name}`}
              onClick={() => remove(name)}
            >
              حذف
            </Button>
          </li>
        ))}
        {projects.length === 0 ? (
          <li className="px-3 py-2 text-sm text-muted-foreground">حُذفت كل المشاريع.</li>
        ) : null}
      </ul>
      <Button ref={reset} variant="secondary" onClick={() => setProjects(initial)}>
        إعادة القائمة
      </Button>
      <Dialog alert controller={confirm.controller}>
        <DialogContent<{ name: string }>>
          {(state) => (
            <>
              <DialogHeader>
                <DialogTitle>حذف {state.payload?.name}?</DialogTitle>
                <DialogDescription>يُحذف المشروع وملفاته لكل من في فريقك.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogCancel>إلغاء</DialogCancel>
                <DialogAction destructive>حذف</DialogAction>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
