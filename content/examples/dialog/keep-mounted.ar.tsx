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
      <DialogTrigger render={<Button variant="secondary" />}>كتابة رد</DialogTrigger>
      <DialogContent keepMounted>
        <DialogHeader>
          <DialogTitle>كتابة رد</DialogTitle>
          <DialogDescription>أغلقها ثم افتحها من جديد: مسودتك ما زالت هنا.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>الرد</FieldLabel>
          <Textarea fullWidth placeholder="شكرًا لتواصلك معنا." />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button />}>إغلاق</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
