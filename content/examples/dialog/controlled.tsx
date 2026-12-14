import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";

// `open` with `onOpenChange` controls it. Every change has a reason, and `details.cancel()` stops it. `onOpenChangeComplete` runs when the exit animation has finished.
export default function DialogControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Dialog
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next);
          outcome(details.reason); // @outcome
        }}
      >
        <DialogTrigger render={<Button variant="secondary" />}>Notifications</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Notification settings</DialogTitle>
            <DialogDescription>Choose what we email you about.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button />}>Done</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Button variant="ghost" aria-pressed={open} onClick={() => setOpen((on) => !on)}>
        {open ? "Close it" : "Open it"}
      </Button>
    </div>
  );
}
