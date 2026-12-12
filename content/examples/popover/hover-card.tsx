import { Avatar, AvatarFallback } from "@/components/okui/avatar";
import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// `trigger="hover"` makes it a Hover Card: a preview of where a link goes. The trigger is a link, so
// pressing it still follows it; resting the pointer on it, or keyboard focus, opens the card.
export default function PopoverHoverCardExample() {
  return (
    <Popover trigger="hover">
      <PopoverTrigger render={<Button variant="link" render={<a href="#profile" />} />}>
        @hollis
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex gap-3">
          <Avatar name="Hollis Grant">
            <AvatarFallback />
          </Avatar>
          <div className="flex flex-col gap-1">
            <PopoverTitle className="text-sm">Hollis Grant</PopoverTitle>
            <PopoverDescription>
              Design engineer on the payments team. Writes about forms and motion.
            </PopoverDescription>
            <p className="text-xs text-muted-foreground">Joined March 2021</p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
