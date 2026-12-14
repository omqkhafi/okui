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

// A Dialog, its trigger and its content. The trigger is a Button, the title and the description name the dialog, and the footer holds the buttons that end the task. A press outside, Escape and a Close part close it, and focus goes back to the trigger.
export default function DialogBasicExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>تعديل الملف</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>تعديل الملف الشخصي</DialogTitle>
          <DialogDescription>
            أجرِ تغييراتك على ملفك الشخصي هنا، ثم احفظها حين تنتهي.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>الاسم</FieldLabel>
          <Input fullWidth defaultValue="علي الناغمش" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>إلغاء</DialogClose>
          <DialogClose render={<Button />}>حفظ التغييرات</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
