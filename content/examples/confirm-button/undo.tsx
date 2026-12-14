"use client";

import { ConfirmButton } from "@/components/okui/confirm-button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// `onUndo` adds Undo to the result, which stays longer so there is time to use it.
export default function ConfirmButtonUndoExample() {
  return (
    <ConfirmButton
      variant="destructive"
      label="Archive thread"
      prompt="Archive this thread?"
      confirmLabel="Archive"
      doneLabel="Archived"
      onConfirm={() => wait(800)}
      onUndo={() => wait(800)}
    />
  );
}
