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
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";

// A trigger's `shortcut` opens the dialog from the keyboard, and `DialogShortcut` shows the keys of this platform. `mod` is Command on Apple platforms and Control elsewhere. The trigger advertises them through `aria-keyshortcuts`.
export default function DialogShortcutExample() {
  return (
    <Dialog>
      <DialogTrigger shortcut="mod+j" render={<Button variant="secondary" />}>
        دعوة
        <DialogShortcut />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>دعوة أشخاص</DialogTitle>
          <DialogDescription>تصلهم رسالة بريد فيها رابط الانضمام.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input fullWidth type="email" dir="ltr" placeholder="wren@example.com" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>إلغاء</DialogClose>
          <DialogClose render={<Button />}>إرسال الدعوة</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
