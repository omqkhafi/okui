import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

export default function PopoverSideStartExample() {
  return (
    <div className="flex justify-center px-24 py-24">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Inline start</PopoverTrigger>
        <PopoverContent side="inline-start">
          <PopoverHeader>
            <PopoverTitle>Delivery window</PopoverTitle>
            <PopoverDescription>Arrives Tuesday between 9 AM and noon.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
