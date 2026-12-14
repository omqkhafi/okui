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

// منبثق and a modal are two levels apart. The popover is at md, which is enough to lift it off the
// page it is open over. The dialog is at xl, because it takes the page's attention.
export default function ShadowsPopupsExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>نافذة منبثقة (md)</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>A popup</PopoverTitle>
            <PopoverDescription>يغادر حال انتهاء المهمة.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
      <Dialog>
        <DialogTrigger render={<Button variant="secondary" />}>نافذة حوارية (xl)</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>نافذة حوارية</DialogTitle>
            <DialogDescription>تقف فوق خلفية معتمة وتستحوذ على انتباه الصفحة.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button />}>تم</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
