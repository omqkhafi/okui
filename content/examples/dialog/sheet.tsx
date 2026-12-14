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

// `presentation="sheet"` shows the task as a sheet that slides up from the bottom, is modal, and can be swiped down to dismiss. It has a handle and keeps its own movement.
export default function DialogSheetExample() {
  return (
    <Dialog presentation="sheet">
      <DialogTrigger render={<Button variant="secondary" />}>Add reminder</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New reminder</DialogTitle>
          <DialogDescription>We will notify you at the time you pick.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Remind me to</FieldLabel>
          <Input fullWidth defaultValue="Send the Q3 roadmap" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
