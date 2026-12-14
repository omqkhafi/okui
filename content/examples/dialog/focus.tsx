import * as React from "react";

import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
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

// `initialFocus` picks where focus starts: a selector, an element or a function. `finalFocus` picks where it goes when the dialog closes. By default focus goes to the first focusable element and comes back to the trigger.
export default function DialogFocusExample() {
  const next = React.useRef<HTMLButtonElement>(null);
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Dialog>
        <DialogTrigger render={<Button variant="secondary" />}>Invite a colleague</DialogTrigger>
        <DialogContent initialFocus="#invite-email" finalFocus={() => next.current}>
          <DialogHeader>
            <DialogTitle>Invite a colleague</DialogTitle>
            <DialogDescription>
              Focus starts on the email field and returns to the button beside the trigger.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input fullWidth />
          </Field>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input id="invite-email" fullWidth type="email" dir="ltr" />
          </Field>
          <DialogFooter>
            <DialogClose render={<Button />}>Done</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Button ref={next} variant="ghost">
        Where focus goes
      </Button>
    </div>
  );
}
