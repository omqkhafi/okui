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
  { size: "sm", label: "صغير" },
  { size: "default", label: "افتراضي" },
  { size: "lg", label: "كبير" },
  { size: "full", label: "ملء الشاشة" },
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
                عرض اللوحة بقدر ما يسمح به حجمها، ولا يتجاوز عرض الشاشة.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button />}>تم</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
