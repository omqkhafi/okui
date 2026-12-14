import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// `inline` renders the panel where it is, inside its parent's layout and stacking, and leaves placing
// it to your CSS: `side`, `align` and the offsets do not apply. Here it opens out of a corner.
export default function PopoverInlineExample() {
  return (
    <div className="relative h-64 w-full max-w-sm overflow-hidden rounded-(--ok-radius-surface) border border-border bg-muted/40">
      <div className="absolute end-3 bottom-3 flex flex-col items-end gap-2">
        <Popover>
          <PopoverContent inline className="static w-64 shadow-lg">
            <PopoverHeader>
              <PopoverTitle>Send feedback</PopoverTitle>
              <PopoverDescription>
                The panel sits in the corner box, above its trigger.
              </PopoverDescription>
            </PopoverHeader>
            <PopoverFooter>
              <PopoverClose render={<Button variant="secondary" size="sm" />}>Close</PopoverClose>
            </PopoverFooter>
          </PopoverContent>
          <PopoverTrigger render={<Button />}>Feedback</PopoverTrigger>
        </Popover>
      </div>
    </div>
  );
}
