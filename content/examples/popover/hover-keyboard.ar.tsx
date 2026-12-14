import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// Keyboard focus opens the card after the same `delay`, so tabbing through a page of links does not
// flash a card at every stop. Tab on a link with an open card moves into the card, Tab past its end
// moves on, and Escape closes it and leaves focus on the link.
export default function PopoverHoverKeyboardExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Popover trigger="hover" delay={400}>
        <PopoverTrigger dir="ltr" href="#kofi">
          @sultan
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle className="text-sm">سلطان الشمري</PopoverTitle>
            <PopoverDescription>مدير هندسة، فريق المنصة.</PopoverDescription>
          </PopoverHeader>
          <Button
            variant="link"
            size="sm"
            className="self-start px-0"
            render={<a href="#kofi-posts" />}
          >
            عرض المنشورات
          </Button>
        </PopoverContent>
      </Popover>
      <Button variant="secondary" size="sm">
        العنصر التالي
      </Button>
    </div>
  );
}
