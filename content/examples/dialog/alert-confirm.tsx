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

const initial = ["Acme", "Globex", "Initech"];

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
        aria-label="Projects"
        className="flex flex-col divide-y rounded-(--ok-radius-surface) border"
      >
        {projects.map((name) => (
          <li key={name} className="flex items-center gap-3 px-3 py-2 text-sm">
            <span className="flex-1">{name}</span>
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Delete ${name}`}
              onClick={() => remove(name)}
            >
              Delete
            </Button>
          </li>
        ))}
        {projects.length === 0 ? (
          <li className="px-3 py-2 text-sm text-muted-foreground">All projects are deleted.</li>
        ) : null}
      </ul>
      <Button ref={reset} variant="outline" onClick={() => setProjects(initial)}>
        Reset the list
      </Button>
      <AlertDialog controller={confirm.controller}>
        <AlertDialogContent<{ name: string }>>
          {(state) => (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {state.payload?.name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  The project and its files are deleted for everyone on your team.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction destructive>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
