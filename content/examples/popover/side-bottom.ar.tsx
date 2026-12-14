import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

export default function PopoverSideBottomExample() {
  return (
    <div className="flex justify-center px-6 py-24">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>أسفل</PopoverTrigger>
        <PopoverContent side="bottom">
          <PopoverHeader>
            <PopoverTitle>موعد التوصيل</PopoverTitle>
            <PopoverDescription>يصل يوم الثلاثاء بين التاسعة صباحًا والظهر.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
