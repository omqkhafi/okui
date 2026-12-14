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

// With `presentation="auto"` it is a centered dialog on a desktop and a sheet on a small touch screen. It is decided each time it opens.
export default function DialogSheetAutoExample() {
  return (
    <Dialog presentation="auto">
      <DialogTrigger render={<Button variant="secondary" />}>Rename</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename the file</DialogTitle>
          <DialogDescription>A dialog here, a sheet on a phone.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input fullWidth defaultValue="report.pdf" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Rename</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
