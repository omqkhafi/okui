import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { useOutcome } from "@/docs/outcome"; // @outcome

// multiple lets several stay open: opening one leaves the others as they are.
export default function AccordionMultipleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={outcome} // @outcome
      multiple
      defaultValue={["shipping", "returns"]}
      className="w-full max-w-md"
    >
      <AccordionItem value="shipping">
        <AccordionHeader>
          <AccordionTrigger>What are your shipping options?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Standard takes 5 to 7 days, express 2 to 3. Every order ships with tracking, and orders
          over $50 ship free.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionHeader>
          <AccordionTrigger>What is your return policy?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Return any unused item in its original packaging within 30 days. Refunds arrive in 5 to 7
          business days.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="support">
        <AccordionHeader>
          <AccordionTrigger>How can I reach support?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Write to us by email or chat. We answer within 24 hours on business days.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
