import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// sideOffset is the gap to the trigger, alignOffset shifts the panel along it, and collisionPadding
// is the room kept from the edges of the window. All three are pixels.
export default function PopoverOffsetsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3 px-6 py-4">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Wide gap</PopoverTrigger>
        <PopoverContent sideOffset={24}>
          <PopoverTitle>sideOffset 24</PopoverTitle>
          <PopoverDescription>Twenty-four pixels from the trigger.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Shifted</PopoverTrigger>
        <PopoverContent align="start" alignOffset={32}>
          <PopoverTitle>alignOffset 32</PopoverTitle>
          <PopoverDescription>Moved 32 pixels along the trigger.</PopoverDescription>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Padded</PopoverTrigger>
        <PopoverContent collisionPadding={48}>
          <PopoverTitle>collisionPadding 48</PopoverTitle>
          <PopoverDescription>Kept 48 pixels from the window's edges.</PopoverDescription>
        </PopoverContent>
      </Popover>
    </div>
  );
}
