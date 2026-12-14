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
  PopoverShortcut,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/okui/popover";

// A trigger's `shortcut` toggles the popover from the keyboard, and `PopoverShortcut` shows the keys
// of this platform. The trigger advertises them through `aria-keyshortcuts`.
export default function PopoverShortcutExample() {
  return (
    <Popover>
      <PopoverTrigger shortcut="mod+i" render={<Button variant="secondary" />}>
        دعوة
        <PopoverShortcut />
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>دعوة أشخاص</PopoverTitle>
          <PopoverDescription>تصلهم رسالة بريد فيها رابط الانضمام.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel>البريد الإلكتروني</FieldLabel>
          <Input fullWidth type="email" placeholder="wren@example.com" />
        </Field>
        <PopoverFooter>
          <PopoverClose render={<Button variant="secondary" size="sm" />}>إلغاء</PopoverClose>
          <PopoverClose render={<Button size="sm" />}>إرسال الدعوة</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
