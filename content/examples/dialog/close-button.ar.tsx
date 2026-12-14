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
      <DialogTrigger render={<Button variant="secondary" />}>ما الجديد</DialogTrigger>
      <DialogContent showClose>
        <DialogHeader>
          <DialogTitle>ما الجديد في هذا الإصدار</DialogTitle>
          <DialogDescription>
            يغلقها الضغط على الزر في الزاوية أو Escape أو الضغط خارجها.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
