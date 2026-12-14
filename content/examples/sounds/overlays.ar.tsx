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
import { SoundProvider } from "@/lib/okui/sound";

// A dialog and a popover report when a person opens and closes them: an open sound, then a close
// sound. Presses are silent here, so the two are easy to hear.
export default function SoundsOverlaysExample() {
  return (
    <SoundProvider sounds={{ press: false }}>
      <div className="flex flex-wrap items-center gap-3">
        <Dialog>
          <DialogTrigger render={<Button variant="secondary" />}>حذف المشروع</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>حذف هذا المشروع؟</DialogTitle>
              <DialogDescription>تبقى ملفاته 30 يومًا ثم تُزال.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" />}>إلغاء</DialogClose>
              <DialogClose render={<Button variant="destructive" />}>حذف</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" />}>التفاصيل</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>آخر تعديل</PopoverTitle>
              <PopoverDescription>أمس عند 4:30 مساءً بواسطة علي الناغمش.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      </div>
    </SoundProvider>
  );
}
