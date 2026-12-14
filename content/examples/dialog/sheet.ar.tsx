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
      <DialogTrigger render={<Button variant="secondary" />}>إضافة تذكير</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>تذكير جديد</DialogTitle>
          <DialogDescription>سننبّهك في الوقت الذي تختاره.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>ذكّرني بـ</FieldLabel>
          <Input fullWidth defaultValue="إرسال خارطة طريق الربع الثالث" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>إلغاء</DialogClose>
          <DialogClose render={<Button />}>حفظ</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
