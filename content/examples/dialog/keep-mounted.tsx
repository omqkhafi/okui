import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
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

// A closed dialog leaves the page after its exit animation. `keepMounted` leaves it there, hidden, so what a person typed is still there when it opens again.
export default function DialogKeepMountedExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Draft a reply</DialogTrigger>
      <DialogContent keepMounted>
        <DialogHeader>
          <DialogTitle>Draft a reply</DialogTitle>
          <DialogDescription>
            Close it and open it again: your draft is still here.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Reply</FieldLabel>
          <Textarea fullWidth placeholder="Thanks for getting in touch." />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button />}>Close</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
