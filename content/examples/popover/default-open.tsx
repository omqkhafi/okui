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

// `defaultOpen` starts it open and leaves it uncontrolled.
export default function PopoverDefaultOpenExample() {
  return (
    <div className="flex justify-center px-6 pt-4 pb-40">
      <Popover defaultOpen>
        <PopoverTrigger render={<Button variant="secondary" />}>What's new</PopoverTrigger>
        <PopoverContent arrow>
          <PopoverHeader>
            <PopoverTitle>What's new</PopoverTitle>
            <PopoverDescription>Comments now support threads and reactions.</PopoverDescription>
          </PopoverHeader>
          <PopoverFooter>
            <PopoverClose render={<Button size="sm" />}>Got it</PopoverClose>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
    </div>
  );
}
