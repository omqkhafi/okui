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
  { modal: true, label: "Modal", note: "The page is dimmed and inert, and it does not scroll." },
  {
    modal: "trap-focus",
    label: "Trap focus",
    note: "Tab stays inside. The page still scrolls and takes clicks.",
  },
  {
    modal: false,
    label: "Non-modal",
    note: "The page stays usable. Tab can leave, and Escape closes it while focus is inside.",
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
              <FieldLabel>Comment</FieldLabel>
              <Textarea fullWidth defaultValue="Looks good to me." />
            </Field>
            <DialogFooter>
              <DialogClose render={<Button />}>Done</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
