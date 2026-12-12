import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Every trigger is in a heading, h3 by default. `as` sets the level so the accordion fits the
// outline of the page: here it sits under an h2, so its headings are h3, and under an h3 they would be h4.
export default function AccordionHeadingLevelExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <section aria-labelledby="faq-title" className="flex w-full max-w-md flex-col gap-3">
      <h2 id="faq-title" className="text-base font-semibold">
        Questions
      </h2>
      <Accordion
        onValueChange={outcome} // @outcome
        variant="outline"
      >
        <AccordionItem value="one">
          <AccordionHeader as="h3">
            <AccordionTrigger>Is it free?</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Yes, for personal use.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionHeader as="h3">
            <AccordionTrigger>Can I cancel?</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>Any time, from your account.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
