import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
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

const modes = [
  { modal: true, label: "نمطي", note: "تُعتَّم الصفحة وتصبح غير قابلة للتفاعل ولا تتمرر." },
  {
    modal: "trap-focus",
    label: "حبس التركيز",
    note: "يبقى Tab في الداخل. تبقى الصفحة قابلة للتمرير والنقر.",
  },
  {
    modal: false,
    label: "غير نمطي",
    note: "تبقى الصفحة قابلة للاستخدام. يمكن لـ Tab الخروج، ويغلقها Escape وهي في التركيز.",
  },
] as const;

// `modal` decides how the dialog shares the page: `true` dims it, makes it inert and locks scrolling; `"trap-focus"` only keeps Tab inside, and a click on the page closes it; `false` puts the dialog beside the page, which stays usable. Only a modal one has the dim.
export default function DialogModalExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {modes.map((mode) => (
        <Dialog key={String(mode.modal)} modal={mode.modal}>
          <DialogTrigger render={<Button variant="secondary" />}>{mode.label}</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{mode.label}</DialogTitle>
              <DialogDescription>{mode.note}</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel>تعليق</FieldLabel>
              <Textarea fullWidth defaultValue="يبدو جيدًا بالنسبة لي." />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button />}>تم</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
