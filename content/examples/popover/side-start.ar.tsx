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
        <PopoverTrigger render={<Button variant="secondary" />}>بداية السطر</PopoverTrigger>
        <PopoverContent side="inline-start">
          <PopoverHeader>
            <PopoverTitle>موعد التوصيل</PopoverTitle>
            <PopoverDescription>يصل يوم الثلاثاء بين التاسعة صباحًا والظهر.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
