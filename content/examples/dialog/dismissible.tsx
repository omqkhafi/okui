import * as React from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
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

// While there is unsaved work `dismissible` is false: Escape and an outside press keep the dialog open and report `onDismissAttempt`, which is where to ask. A Close part and the trigger still close it.
export default function DialogDismissibleExample() {
  const outcome = useOutcome(); // @outcome
  const [open, setOpen] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [asking, setAsking] = React.useState(false);
  const close = () => {
    setOpen(false);
    setNote("");
    setAsking(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
      dismissible={note === ""}
      onDismissAttempt={(details) => {
        outcome(details.reason); // @outcome
        setAsking(true);
      }}
    >
      <DialogTrigger render={<Button variant="secondary" />}>Add note</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a note</DialogTitle>
          <DialogDescription>Only your team can see it.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Note</FieldLabel>
          <Textarea
            fullWidth
            value={note}
            onChange={(event) => setNote(event.currentTarget.value)}
            placeholder="Call the printer about the proofs."
          />
        </Field>
        {asking ? (
          <div role="alert" className="flex flex-col gap-3 text-sm">
            Discard your note?
            <DialogFooter>
              <Button variant="secondary" onClick={() => setAsking(false)}>
                Keep editing
              </Button>
              <Button variant="destructive" onClick={close}>
                Discard
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <Button onClick={close}>Save</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
