"use client";

import { Button } from "@/components/okui/button";
import { useFlash } from "@/hooks/okui/use-micro-interaction";

// The result of an action washes over the control once. `ok-flash` draws the wash, `useFlash`
// plays it: success in the success color, error in the destructive one. For a person who asks for
// less motion nothing plays, so the state is always also in the label or an icon.
export default function MicroFlashExample() {
  const saved = useFlash<HTMLButtonElement>();
  const failed = useFlash<HTMLButtonElement>();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        ref={saved.ref}
        variant="secondary"
        className="ok-flash"
        onClick={() => saved.flash("success")}
      >
        Save
      </Button>
      <Button
        ref={failed.ref}
        variant="secondary"
        className="ok-flash"
        onClick={() => failed.flash("error")}
      >
        Save and fail
      </Button>
    </div>
  );
}
