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
        الأسئلة
      </h2>
      <Accordion
        onValueChange={outcome} // @outcome
        variant="outline"
      >
        <AccordionItem value="one">
          <AccordionHeader as="h3">
            <AccordionTrigger>هل هو مجاني؟</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>نعم، للاستخدام الشخصي.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionHeader as="h3">
            <AccordionTrigger>هل أستطيع الإلغاء؟</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>في أي وقت من حسابك.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
