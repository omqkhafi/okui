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
      <DialogTrigger render={<Button variant="secondary" />}>الحساب</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>الحساب</DialogTitle>
          <DialogDescription>أدِر طريقة تسجيل دخولك.</DialogDescription>
        </DialogHeader>
        <Dialog>
          <DialogTrigger render={<Button variant="secondary" className="self-start" />}>
            تغيير كلمة المرور
          </DialogTrigger>
          <DialogContent size="sm">
            <DialogHeader>
              <DialogTitle>تغيير كلمة المرور</DialogTitle>
              <DialogDescription>استخدم ١٢ حرفًا على الأقل.</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel>كلمة المرور الجديدة</FieldLabel>
              <Input fullWidth type="password" />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" />}>إلغاء</DialogClose>
              <DialogClose render={<Button />}>تحديث</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <DialogFooter>
          <DialogClose render={<Button />}>تم</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
