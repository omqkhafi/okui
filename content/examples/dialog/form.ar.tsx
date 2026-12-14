import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome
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

// A form with `method="dialog"` closes the dialog when it is valid and submitted. The `value` of the submit button is the `returnValue`, which `onOpenChange` reports.
export default function DialogFormExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Dialog
      onOpenChange={(open, details) => {
        if (!open) outcome(details.returnValue ?? details.reason); // @outcome
      }}
    >
      <DialogTrigger render={<Button variant="secondary" />}>جهة اتصال جديدة</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>جهة اتصال جديدة</DialogTitle>
          <DialogDescription>أضف شخصًا إلى دفتر العناوين.</DialogDescription>
        </DialogHeader>
        <form method="dialog" className="flex flex-col gap-4">
          <Field>
            <FieldLabel>الاسم</FieldLabel>
            <Input fullWidth required placeholder="سارة العتيبي" />
          </Field>
          <Field>
            <FieldLabel>البريد الإلكتروني</FieldLabel>
            <Input fullWidth required type="email" dir="ltr" placeholder="wren@example.com" />
          </Field>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>إلغاء</DialogClose>
            <Button type="submit" value="saved">
              حفظ جهة الاتصال
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
