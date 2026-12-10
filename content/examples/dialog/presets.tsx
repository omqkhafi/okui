import { Button } from "@/components/okui/button";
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

const shapes = ["sharp", "rounded", "pill"] as const;

// The panel follows `--ok-radius-surface-lg`, so `data-ok-shape` on a container changes it along with the cards: square under sharp, the theme radius under rounded and a larger one under pill.
export default function DialogPresetsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {shapes.map((shape) => (
        <div key={shape} data-ok-shape={shape}>
          <Dialog>
            <DialogTrigger render={<Button variant="outline" />}>{shape}</DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader>
                <DialogTitle>{shape}</DialogTitle>
                <DialogDescription>The corners come from the page's shape.</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button />}>Done</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      ))}
    </div>
  );
}
