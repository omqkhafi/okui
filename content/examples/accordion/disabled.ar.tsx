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
          <AccordionTrigger>هل أستطيع رؤية سجل حسابي؟</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>نعم. كل طلب في السنوات الخمس الأخيرة في حسابك.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="premium" disabled>
        <AccordionHeader>
          <AccordionTrigger>ميزات المميز</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>دعم ذو أولوية ووصول مبكر.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="email">
        <AccordionHeader>
          <AccordionTrigger>كيف أغيّر بريدي؟</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>افتح الإعدادات ثم الحساب.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
