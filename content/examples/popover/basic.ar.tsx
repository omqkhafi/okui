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

export default function PopoverBasicExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>مشاركة</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>مشاركة المستند</PopoverTitle>
          <PopoverDescription>يمكن لأي شخص لديه الرابط أن يطّلع عليه.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel>الرابط</FieldLabel>
          <Input readOnly fullWidth dir="ltr" defaultValue="acme.app/d/q3-roadmap" />
        </Field>
        <PopoverFooter>
          <PopoverClose render={<Button variant="secondary" size="sm" />}>إلغاء</PopoverClose>
          <PopoverClose render={<Button size="sm" />}>نسخ الرابط</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
