import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

export default function PopoverAlignCenterExample() {
  return (
    <div className="flex justify-center px-6 py-4">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>Align center</PopoverTrigger>
        <PopoverContent align="center">
          <PopoverHeader>
            <PopoverTitle>Delivery window</PopoverTitle>
            <PopoverDescription>Arrives Tuesday between 9 AM and noon.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
