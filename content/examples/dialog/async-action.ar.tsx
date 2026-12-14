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
      <DialogTrigger render={<Button variant="secondary" />}>أرشفة المشروع</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>أرشفة هذا المشروع؟</DialogTitle>
          <DialogDescription>
            يغادر قائمتك ويبقى قابلًا للقراءة. تستغرق الأرشفة لحظة.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogCancel>إلغاء</DialogCancel>
          <DialogAction
            action={async () => {
              await wait(1500);
              outcome("archived"); // @outcome
            }}
          >
            أرشفة
          </DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
