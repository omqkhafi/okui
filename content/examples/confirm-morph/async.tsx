"use client";

import { useRef } from "react";

import { ConfirmMorph } from "@/components/okui/confirm-morph";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// `onConfirm` returns a promise: the control shows that it works, ignores a second press, and shows
// the result. A rejection shows the error with Retry, which runs the same handler again.
export default function ConfirmMorphAsyncExample() {
  const attempts = useRef(0);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmMorph
        variant="destructive"
        label="Delete (works)"
        prompt="Delete this file?"
        confirmLabel="Delete"
        pendingLabel="Deleting…"
        doneLabel="Deleted"
        onConfirm={() => wait(1200)}
      />
      <ConfirmMorph
        variant="destructive"
        label="Delete (fails once)"
        prompt="Delete this file?"
        confirmLabel="Delete"
        pendingLabel="Deleting…"
        doneLabel="Deleted"
        errorLabel="Couldn’t delete"
        onConfirm={async () => {
          await wait(1200);
          attempts.current += 1;
          if (attempts.current % 2 === 1) throw new Error("Network");
        }}
      />
    </div>
  );
}
