import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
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

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A Close part's `action` runs before the dialog closes. Return a promise and the dialog stays open while it runs: the part is busy, the other parts and every dismissal are refused, and a screen reader hears the pending announcement after a second.
export default function DialogAsyncActionExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Archive project</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archive this project?</AlertDialogTitle>
          <AlertDialogDescription>
            It leaves your list and stays readable. The archive takes a moment.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            action={async () => {
              await wait(1500);
              outcome("archived"); // @outcome
            }}
          >
            Archive
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
