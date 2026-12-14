import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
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

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A Close part's `action` runs before the dialog closes. Return a promise and the dialog stays open while it runs: the part is busy, the other parts and every dismissal are refused, and a screen reader hears the pending announcement after a second.
export default function DialogAsyncActionExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Dialog alert>
      <DialogTrigger render={<Button variant="secondary" />}>Archive project</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Archive this project?</DialogTitle>
          <DialogDescription>
            It leaves your list and stays readable. The archive takes a moment.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogCancel>Cancel</DialogCancel>
          <DialogAction
            action={async () => {
              await wait(1500);
              outcome("archived"); // @outcome
            }}
          >
            Archive
          </DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
