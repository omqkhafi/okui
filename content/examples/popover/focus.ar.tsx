import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Input } from "@/components/okui/input";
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

// `initialFocus` picks the first focused element (a selector here, or "none"); `finalFocus` picks
// where focus goes back to. By default it starts on the first focusable element and returns to the trigger.
export default function PopoverFocusExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>إعادة تسمية</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>إعادة تسمية الملف</PopoverTitle>
            <PopoverDescription>يبدأ التركيز في أول حقل.</PopoverDescription>
          </PopoverHeader>
          <Field>
            <FieldLabel>الاسم</FieldLabel>
            <Input fullWidth defaultValue="خارطة الربع الثالث.pdf" />
          </Field>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>نشر</PopoverTrigger>
        <PopoverContent initialFocus="[data-autofocus]">
          <PopoverHeader>
            <PopoverTitle>نشر التغييرات؟</PopoverTitle>
            <PopoverDescription>يبدأ التركيز على «نشر»، لا على «إلغاء».</PopoverDescription>
          </PopoverHeader>
          <PopoverFooter>
            <PopoverClose render={<Button variant="secondary" size="sm" />}>إلغاء</PopoverClose>
            <PopoverClose render={<Button size="sm" data-autofocus="" />}>نشر</PopoverClose>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>الحالة</PopoverTrigger>
        <PopoverContent initialFocus="none" finalFocus="none">
          <PopoverHeader>
            <PopoverTitle>كل الأنظمة تعمل بشكل طبيعي</PopoverTitle>
            <PopoverDescription>يبقى التركيز على الزر.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
