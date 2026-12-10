import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { Field, FieldLabel } from "@/components/okui/field";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// keepMounted keeps a closed panel in the page, hidden, so a field keeps what was typed into it.
// On the accordion it applies to every panel; on one panel, to that panel.
export default function AccordionKeepMountedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={(value) => outcome(value, "accordion")} // @outcome
      variant="outline"
      className="w-full max-w-md"
      defaultValue={["reply"]}
    >
      <AccordionItem value="reply">
        <AccordionHeader>
          <AccordionTrigger>Reply to this thread</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel keepMounted>
          <Field>
            <FieldLabel>Message</FieldLabel>
            <Textarea
              onValueChange={(value) => outcome(value, "textarea")} // @outcome
              fullWidth
              placeholder="Write a reply…"
            />
          </Field>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="formatting">
        <AccordionHeader>
          <AccordionTrigger>Formatting</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Use bold, italics and code. Links paste as previews.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
