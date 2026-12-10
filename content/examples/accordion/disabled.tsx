import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { useOutcome } from "@/docs/outcome"; // @outcome

// disabled on an item stops it from opening or closing. Its trigger stays in the tab order and says
// aria-disabled, so a person can still find it. On the accordion it disables every item.
export default function AccordionDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={outcome} // @outcome
      variant="outline"
      className="w-full max-w-md"
    >
      <AccordionItem value="history">
        <AccordionHeader>
          <AccordionTrigger>Can I see my account history?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Yes. Every order from the last five years is in your account.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="premium" disabled>
        <AccordionHeader>
          <AccordionTrigger>Premium features</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Priority support and early access.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="email">
        <AccordionHeader>
          <AccordionTrigger>How do I change my email?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Open Settings, then Account.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
