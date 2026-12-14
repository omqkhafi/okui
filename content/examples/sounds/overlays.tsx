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
          <DialogTrigger render={<Button variant="secondary" />}>Delete project</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete this project?</DialogTitle>
              <DialogDescription>Its files are kept for 30 days, then removed.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
              <DialogClose render={<Button variant="destructive" />}>Delete</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" />}>Details</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Last edited</PopoverTitle>
              <PopoverDescription>Yesterday at 4:30 PM by Hollis Grant.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>
      </div>
    </SoundProvider>
  );
}
