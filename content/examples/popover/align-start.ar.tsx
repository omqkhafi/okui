import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

export default function PopoverAlignStartExample() {
  return (
    <div className="flex justify-center px-6 py-4">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>محاذاة البداية</PopoverTrigger>
        <PopoverContent align="start">
          <PopoverHeader>
            <PopoverTitle>موعد التوصيل</PopoverTitle>
            <PopoverDescription>يصل يوم الثلاثاء بين التاسعة صباحًا والظهر.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
