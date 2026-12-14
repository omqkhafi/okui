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
        <PopoverTrigger render={<Button variant="secondary" />}>محاذاة الوسط</PopoverTrigger>
        <PopoverContent align="center">
          <PopoverHeader>
            <PopoverTitle>موعد التوصيل</PopoverTitle>
            <PopoverDescription>يصل يوم الثلاثاء بين التاسعة صباحًا والظهر.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
