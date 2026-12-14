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
      <PopoverTrigger render={<Button variant="secondary" />}>Share</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Share this document</PopoverTitle>
          <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel>Link</FieldLabel>
          <Input readOnly fullWidth dir="ltr" defaultValue="acme.app/d/q3-roadmap" />
        </Field>
        <PopoverFooter>
          <PopoverClose render={<Button variant="secondary" size="sm" />}>Cancel</PopoverClose>
          <PopoverClose render={<Button size="sm" />}>Copy link</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
