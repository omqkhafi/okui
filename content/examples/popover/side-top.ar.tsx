import { Button } from "@/components/okui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

export default function PopoverSideTopExample() {
  return (
    <div className="flex justify-center px-6 py-24">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>أعلى</PopoverTrigger>
        <PopoverContent side="top">
          <PopoverHeader>
            <PopoverTitle>موعد التوصيل</PopoverTitle>
            <PopoverDescription>يصل يوم الثلاثاء بين التاسعة صباحًا والظهر.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
