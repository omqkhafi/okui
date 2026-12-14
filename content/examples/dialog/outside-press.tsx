import { Button } from "@/components/okui/button";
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

// A press outside closes a modal dialog. `closeOnOutsidePress={false}` stops that, so only Escape and a Close part do. `onDismissAttempt` reports the press that was refused.
export default function DialogOutsidePressExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Dialog
      closeOnOutsidePress={false}
      onDismissAttempt={(details) => outcome(details.reason)} // @outcome
    >
      <DialogTrigger render={<Button variant="secondary" />}>Open</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pick a plan</DialogTitle>
          <DialogDescription>
            Pressing outside the panel does not close it. Escape and Done do.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
