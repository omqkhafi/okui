import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome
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

// `keepMounted` leaves the closed panel in the page, hidden, so what a person typed is still there
// when it opens again. `onOpenChangeComplete` runs after the animation.
export default function PopoverKeepMountedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Popover
      onOpenChangeComplete={(open) => outcome(open ? "open" : "closed")} // @outcome
    >
      <PopoverTrigger render={<Button variant="secondary" />}>رد</PopoverTrigger>
      <PopoverContent keepMounted>
        <PopoverHeader>
          <PopoverTitle>رد سريع</PopoverTitle>
          <PopoverDescription>أغلقها ثم افتحها مجددًا: نصك ما زال هنا.</PopoverDescription>
        </PopoverHeader>
        <Field>
          <FieldLabel>الرسالة</FieldLabel>
          <Textarea fullWidth />
        </Field>
        <PopoverFooter>
          <PopoverClose render={<Button size="sm" />}>تم</PopoverClose>
        </PopoverFooter>
      </PopoverContent>
    </Popover>
  );
}
