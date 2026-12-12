import { Button } from "@/components/okui/button";
import {
  Dialog,
  DialogAction,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";

// `alert` makes the dialog a question that must be answered. It has the `alertdialog` role, ignores a press outside and starts on the first answer, so put the safe one first. `destructive` makes the action a destructive Button, which carries `data-agent-confirm`.
export default function DialogAlertExample() {
  return (
    <Dialog alert>
      <DialogTrigger render={<Button variant="destructive" />}>حذف المشروع</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>حذف هذا المشروع؟</DialogTitle>
          <DialogDescription>
            يحذف هذا الإجراء المشروع وملفاته وسجل نشره نهائيًا لكل من في فريقك.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogCancel>إلغاء</DialogCancel>
          <DialogAction destructive>حذف</DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
