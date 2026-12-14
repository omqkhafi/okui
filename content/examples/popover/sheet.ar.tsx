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

// `presentation="sheet"` shows the task as a sheet that slides up from the bottom, is modal, and can
// be swiped down to dismiss. `"auto"` does that only on a small touch screen.
export default function PopoverSheetExample() {
  return (
    <Popover presentation="sheet">
      <PopoverTrigger render={<Button variant="secondary" />}>إضافة تذكير</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>تذكير جديد</PopoverTitle>
          <PopoverDescription>سننبّهك في الوقت الذي تختاره.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel>ذكّرني بـ</FieldLabel>
          <Input fullWidth defaultValue="إرسال خارطة الربع الثالث" />
        </Field>
        <PopoverFooter>
          <PopoverClose render={<Button variant="secondary" size="sm" />}>إلغاء</PopoverClose>
          <PopoverClose render={<Button size="sm" />}>حفظ</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
