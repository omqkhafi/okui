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
          <AccordionTrigger>Which fruit do you stock?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Apples, pears, mangoes and, in summer, pineapple.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="organic">
        <AccordionHeader>
          <AccordionTrigger>Is it organic?</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Everything we stock is certified organic.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
