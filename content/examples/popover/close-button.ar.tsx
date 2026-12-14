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
      <PopoverTrigger render={<Button variant="secondary" />}>نصائح</PopoverTrigger>
      <PopoverContent showClose>
        <PopoverHeader>
          <PopoverTitle>اعمل بسرعة أكبر</PopoverTitle>
          <PopoverDescription>اضغط Escape أو الزر في الزاوية لإغلاق هذا.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
