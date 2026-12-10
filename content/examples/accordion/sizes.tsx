import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";

// size sets the text and the padding of every trigger and panel together.
export default function AccordionSizesExample() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Accordion key={size} variant="outline" size={size} defaultValue={["shipping"]}>
          <AccordionItem value="shipping">
            <AccordionHeader>
              <AccordionTrigger>{size}: Shipping options</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>The panel follows the size of its trigger.</AccordionPanel>
          </AccordionItem>
          <AccordionItem value="returns">
            <AccordionHeader>
              <AccordionTrigger>Return policy</AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>Thirty days, in the original packaging.</AccordionPanel>
          </AccordionItem>
        </Accordion>
      ))}
    </div>
  );
}
