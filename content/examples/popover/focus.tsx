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
        <PopoverTrigger render={<Button variant="secondary" />}>Rename</PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Rename file</PopoverTitle>
            <PopoverDescription>Focus starts in the first field.</PopoverDescription>
          </PopoverHeader>
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input fullWidth defaultValue="Q3 roadmap.pdf" />
          </Field>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Publish</PopoverTrigger>
        <PopoverContent initialFocus="[data-autofocus]">
          <PopoverHeader>
            <PopoverTitle>Publish changes?</PopoverTitle>
            <PopoverDescription>Focus starts on Publish, not Cancel.</PopoverDescription>
          </PopoverHeader>
          <PopoverFooter>
            <PopoverClose render={<Button variant="secondary" size="sm" />}>Cancel</PopoverClose>
            <PopoverClose render={<Button size="sm" data-autofocus="" />}>Publish</PopoverClose>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Status</PopoverTrigger>
        <PopoverContent initialFocus="none" finalFocus="none">
          <PopoverHeader>
            <PopoverTitle>All systems normal</PopoverTitle>
            <PopoverDescription>Focus stays on the trigger.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  );
}
