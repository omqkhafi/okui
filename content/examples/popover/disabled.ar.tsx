import { Button } from "@/components/okui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/okui/popover";

// `disabled` on the trigger stops it from opening the popover. `focusableWhenDisabled` keeps it in
// the tab order with `aria-disabled`, so it can still be reached.
export default function PopoverDisabledExample() {
  return (
    <Popover>
      <PopoverTrigger disabled focusableWhenDisabled render={<Button variant="secondary" />}>
        إعدادات الفريق
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>إعدادات الفريق</PopoverTitle>
      </PopoverContent>
    </Popover>
  );
}
