import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// A popover opened from inside another stays inside it: pressing in the inner one is not an outside
// press for the outer one, and Escape closes the inner one first.
export default function PopoverNestedExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Options</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Options</PopoverTitle>
          <PopoverDescription>Open one more from here.</PopoverDescription>
        </PopoverHeader>
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" size="sm" />}>
            Advanced
          </PopoverTrigger>
          <PopoverContent side="inline-end" align="start" className="w-56">
            <PopoverTitle>Advanced</PopoverTitle>
            <PopoverDescription>Closes first on Escape.</PopoverDescription>
          </PopoverContent>
        </Popover>
      </PopoverContent>
    </Popover>
  );
}
