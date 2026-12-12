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
      <PopoverTrigger dir="ltr" render={<Button variant="link" render={<a href="#profile" />} />}>
        @khalid
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex gap-3">
          <Avatar name="خالد المنصوري">
            <AvatarFallback />
          </Avatar>
          <div className="flex flex-col gap-1">
            <PopoverTitle className="text-sm">خالد المنصوري</PopoverTitle>
            <PopoverDescription>
              مهندس تصميم في فريق المدفوعات. يكتب عن النماذج والحركة.
            </PopoverDescription>
            <p className="text-xs text-muted-foreground">انضم في مارس 2021</p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
