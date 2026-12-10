import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  createConfirm,
} from "@/components/okui/dialog";

const initial = ["أكمي", "غلوبكس", "إنيتك"];

// `createConfirm` makes a function that asks and resolves `true` for the action with `value="confirm"`. One alert dialog, connected through its controller, serves every row.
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
        className="flex flex-col divide-y rounded-(--ok-radius-surface) border"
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
      <Button ref={reset} variant="outline" onClick={() => setProjects(initial)}>
        إعادة القائمة
      </Button>
      <AlertDialog controller={confirm.controller}>
        <AlertDialogContent<{ name: string }>>
          {(state) => (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>حذف {state.payload?.name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  يُحذف المشروع وملفاته لكل من في فريقك.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>إلغاء</AlertDialogCancel>
                <AlertDialogAction destructive>حذف</AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
