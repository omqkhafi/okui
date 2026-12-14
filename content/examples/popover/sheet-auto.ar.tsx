import { Button } from "@/components/okui/button";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldLabel } from "@/components/okui/field";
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

// With `presentation="auto"` it is a floating panel on a desktop and a sheet on a phone. It is
// decided each time it opens, so turning a tablet changes the next open.
export default function PopoverSheetAutoExample() {
  return (
    <Popover presentation="auto">
      <PopoverTrigger render={<Button variant="secondary" />}>المرشحات</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>المرشحات</PopoverTitle>
          <PopoverDescription>لوحة هنا، وورقة سفلية على الهاتف.</PopoverDescription>
        </PopoverHeader>
        <Field orientation="horizontal">
          <Checkbox defaultChecked />
          <FieldLabel>متوفر</FieldLabel>
        </Field>
        <Field orientation="horizontal">
          <Checkbox />
          <FieldLabel>عليه خصم</FieldLabel>
        </Field>
        <PopoverFooter>
          <PopoverClose render={<Button size="sm" />}>تطبيق</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
