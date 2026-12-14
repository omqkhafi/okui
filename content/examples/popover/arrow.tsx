import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";
import { HelpCircleIcon } from "@/lib/okui/icons/help-circle";

// `arrow` adds a pointer toward the trigger. It follows the side the panel landed on, including after
// a flip, and points at the middle of the trigger even when `align` moves the panel.
export default function PopoverArrowExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3 px-6 py-4">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" size="icon" aria-label="Help" />}>
          <Icon icon={HelpCircleIcon} />
        </PopoverTrigger>
        <PopoverContent arrow>
          <PopoverHeader>
            <PopoverTitle>Keyboard shortcuts</PopoverTitle>
            <PopoverDescription>Press ? anywhere to see them all.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Arrow at the end</PopoverTrigger>
        <PopoverContent arrow align="start" side="inline-end">
          <PopoverHeader>
            <PopoverTitle>Keyboard shortcuts</PopoverTitle>
            <PopoverDescription>Press ? anywhere to see them all.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
