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

// A dialog opened from inside another joins its stack. Escape closes the topmost one and returns focus to its trigger, and closing the parent closes its children.
export default function DialogNestedExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Account</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Account</DialogTitle>
          <DialogDescription>Manage how you sign in.</DialogDescription>
        </DialogHeader>
        <Dialog>
          <DialogTrigger render={<Button variant="secondary" className="self-start" />}>
            Change password
          </DialogTrigger>
          <DialogContent size="sm">
            <DialogHeader>
              <DialogTitle>Change password</DialogTitle>
              <DialogDescription>Use at least 12 characters.</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel>New password</FieldLabel>
              <Input fullWidth type="password" />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
              <DialogClose render={<Button />}>Update</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <DialogFooter>
          <DialogClose render={<Button />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
