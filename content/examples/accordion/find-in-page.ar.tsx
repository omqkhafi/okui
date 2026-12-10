import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { useOutcome } from "@/docs/outcome"; // @outcome

// hiddenUntilFound keeps closed panels in the page as hidden="until-found", so the browser's find in
// page, and a link to text inside one, open it. A match opens without an animation.
export default function AccordionFindInPageExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={outcome} // @outcome
      hiddenUntilFound
      variant="outline"
      className="w-full max-w-md"
    >
      <AccordionItem value="fruit">
        <AccordionHeader>
          <AccordionTrigger>أي فاكهة تبيعون؟</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>تفاح وكمثرى ومانجو، وفي الصيف أناناس.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="organic">
        <AccordionHeader>
          <AccordionTrigger>هل هي عضوية؟</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>كل ما نبيعه عضوي معتمد.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
