import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { useOutcome } from "@/docs/outcome"; // @outcome

// One section is open at a time, and the open one can be closed again. The value is always an array.
export default function AccordionOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={outcome} // @outcome
      defaultValue={["shipping"]}
      className="w-full max-w-md"
    >
      <AccordionItem value="shipping">
        <AccordionHeader as="h2">
          <AccordionTrigger>What are your shipping options?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Standard takes 5 to 7 days, express 2 to 3. Every order ships with tracking, and orders
          over $50 ship free.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionHeader as="h2">
          <AccordionTrigger>What is your return policy?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Return any unused item in its original packaging within 30 days. Refunds arrive in 5 to 7
          business days.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="support">
        <AccordionHeader as="h2">
          <AccordionTrigger>How can I reach support?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Write to us by email or chat. We answer within 24 hours on business days.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
