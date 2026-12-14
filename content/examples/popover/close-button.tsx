import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// `showClose` puts a close button in the corner. Its name comes from the page's language.
export default function PopoverCloseButtonExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Tips</PopoverTrigger>
      <PopoverContent showClose>
        <PopoverHeader>
          <PopoverTitle>Work faster</PopoverTitle>
          <PopoverDescription>
            Press Escape or the button in the corner to close this.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
