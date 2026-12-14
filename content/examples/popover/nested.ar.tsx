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
      <PopoverTrigger render={<Button variant="secondary" />}>الخيارات</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>الخيارات</PopoverTitle>
          <PopoverDescription>افتح لوحة أخرى من هنا.</PopoverDescription>
        </PopoverHeader>
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" size="sm" />}>متقدم</PopoverTrigger>
          <PopoverContent side="inline-end" align="start" className="w-56">
            <PopoverTitle>متقدم</PopoverTitle>
            <PopoverDescription>تُغلق أولًا عند الضغط على Escape.</PopoverDescription>
          </PopoverContent>
        </Popover>
      </PopoverContent>
    </Popover>
  );
}
