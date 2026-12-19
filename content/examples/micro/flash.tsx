"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { useFlash } from "@/hooks/okui/use-micro-interaction";

// The result of an action washes over the control once. `ok-flash` draws the wash and `useFlash`
// triggers it: success in the success role, error in destructive. Under reduced motion nothing
// flashes, so a status word reports the outcome either way.
export default function MicroFlashExample() {
  const saved = useFlash<HTMLButtonElement>();
  const failed = useFlash<HTMLButtonElement>();
  const [note, setNote] = useState("Ready to save changes.");
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-(--ok-radius-surface-lg) bg-card p-5 shadow-md">
      <div className="flex flex-wrap gap-2">
        <Button
          ref={saved.ref}
          variant="secondary"
          className="ok-flash"
          onClick={() => {
            saved.flash("success");
            setNote("Changes saved.");
          }}
        >
          Save
        </Button>
        <Button
          ref={failed.ref}
          variant="secondary"
          className="ok-flash"
          onClick={() => {
            failed.flash("error");
            setNote("Could not save. Try again.");
          }}
        >
          Save and fail
        </Button>
      </div>
      <p role="status" className="text-xs text-muted-foreground">
        {note}
      </p>
    </div>
  );
}
