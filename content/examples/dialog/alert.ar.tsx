import { Button } from "@/components/okui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/okui/dialog";

// An alert dialog is a question that must be answered. It has the `alertdialog` role, ignores a press outside and starts on the first answer, so put the safe one first. `destructive` makes the action a destructive Button, which carries `data-agent-confirm`.
export default function DialogAlertExample() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>حذف المشروع</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>حذف هذا المشروع؟</AlertDialogTitle>
          <AlertDialogDescription>
            يحذف هذا الإجراء المشروع وملفاته وسجل نشره نهائيًا لكل من في فريقك.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>إلغاء</AlertDialogCancel>
          <AlertDialogAction destructive>حذف</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
