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

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
  { size: "full", label: "Full screen" },
] as const;

// `size` sets how wide the panel may be: sm, default and lg, or full for the whole screen. Every size is as wide as the screen minus a margin until it reaches its limit.
export default function DialogSizesExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {sizes.map(({ size, label }) => (
        <Dialog key={size}>
          <DialogTrigger render={<Button variant="secondary" />}>{label}</DialogTrigger>
          <DialogContent size={size}>
            <DialogHeader>
              <DialogTitle>{label}</DialogTitle>
              <DialogDescription>
                The panel is as wide as its size allows, and no wider than the screen.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button />}>Done</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
