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
      <DialogTrigger render={<Button variant="secondary" />}>إعادة التسمية</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>إعادة تسمية الملف</DialogTitle>
          <DialogDescription>حوار هنا، وورقة سفلية على الهاتف.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>الاسم</FieldLabel>
          <Input fullWidth defaultValue="التقرير.pdf" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>إلغاء</DialogClose>
          <DialogClose render={<Button />}>إعادة التسمية</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
