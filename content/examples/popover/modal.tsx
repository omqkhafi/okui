import { Button } from "@/components/okui/button";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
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

const modes = [
  { modal: false, label: "Non-modal", note: "Tab can leave, and focus leaving closes it." },
  {
    modal: "trap-focus",
    label: "Trap focus",
    note: "Tab stays inside. The page still scrolls and takes clicks.",
  },
  { modal: true, label: "Modal", note: "Tab stays inside. The page is inert and does not scroll." },
] as const;

// `modal` decides how the popover shares the page: false leaves it usable and closes when focus
// leaves, "trap-focus" keeps Tab inside, and true also makes the page inert and locks scrolling.
export default function PopoverModalExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {modes.map((mode) => (
        <Popover key={String(mode.modal)} modal={mode.modal}>
          <PopoverTrigger render={<Button variant="secondary" />}>{mode.label}</PopoverTrigger>
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>{mode.label}</PopoverTitle>
              <PopoverDescription>{mode.note}</PopoverDescription>
            </PopoverHeader>
            <Field>
              <FieldLabel>Comment</FieldLabel>
              <Textarea fullWidth defaultValue="Looks good to me." />
            </Field>
            <PopoverFooter>
              <PopoverClose render={<Button variant="secondary" size="sm" />}>Cancel</PopoverClose>
              <PopoverClose render={<Button size="sm" />}>Comment</PopoverClose>
            </PopoverFooter>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}
