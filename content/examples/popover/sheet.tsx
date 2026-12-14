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
      <PopoverTrigger render={<Button variant="secondary" />}>Add reminder</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>New reminder</PopoverTitle>
          <PopoverDescription>We'll notify you at the time you pick.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel>Remind me to</FieldLabel>
          <Input fullWidth defaultValue="Send the Q3 roadmap" />
        </Field>
        <PopoverFooter>
          <PopoverClose render={<Button variant="secondary" size="sm" />}>Cancel</PopoverClose>
          <PopoverClose render={<Button size="sm" />}>Save</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
