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
        <PopoverTrigger render={<Button variant="secondary" />}>الجديد</PopoverTrigger>
        <PopoverContent arrow>
          <PopoverHeader>
            <PopoverTitle>الجديد</PopoverTitle>
            <PopoverDescription>صارت التعليقات تدعم الردود المتسلسلة والتفاعلات.</PopoverDescription>
          </PopoverHeader>
          <PopoverFooter>
            <PopoverClose render={<Button size="sm" />}>فهمت</PopoverClose>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
    </div>
  );
}
