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
          <AccordionTrigger>ما خيارات الشحن لديكم؟</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          العادي يستغرق من 5 إلى 7 أيام، والسريع من 2 إلى 3. كل طلب يُشحن مع تتبع، والطلبات فوق 50
          دولارًا شحنها مجاني.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionHeader>
          <AccordionTrigger>ما سياسة الإرجاع؟</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          أعد أي منتج غير مستخدم في تغليفه الأصلي خلال 30 يومًا. يصل المبلغ المسترد خلال 5 إلى 7 أيام
          عمل.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="support">
        <AccordionHeader>
          <AccordionTrigger>كيف أتواصل مع الدعم؟</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>راسلنا بالبريد أو المحادثة. نرد خلال 24 ساعة في أيام العمل.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
