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
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// A popup and a modal are two levels apart. The popover is at md, which is enough to lift it off the
// page it is open over. The dialog is at xl, because it takes the page's attention.
export default function ShadowsPopupsExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Popover (md)</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>A popup</PopoverTitle>
            <PopoverDescription>It leaves as soon as the task is done.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
      <Dialog>
        <DialogTrigger render={<Button variant="secondary" />}>Dialog (xl)</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>A modal</DialogTitle>
            <DialogDescription>
              It sits over a backdrop and holds the page's attention.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button />}>Done</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
