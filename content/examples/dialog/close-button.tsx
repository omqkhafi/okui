import { Button } from "@/components/okui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/okui/dialog";

// `showClose` puts a close button in the corner, named from the page's language. The title leaves room for it, and it sits at the end corner in both directions.
export default function DialogCloseButtonExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>What is new</DialogTrigger>
      <DialogContent showClose>
        <DialogHeader>
          <DialogTitle>What is new in this version</DialogTitle>
          <DialogDescription>
            A press on the button in the corner, Escape or a press outside closes it.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
