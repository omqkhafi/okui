import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";
import { useOutcome } from "@/docs/outcome"; // @outcome

// An accordion inside the panel of another. Each has its own value, so opening one never closes the other.
export default function AccordionNestedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={(value) => outcome(value, "accordion")} // @outcome
      variant="outline"
      className="w-full max-w-md"
      defaultValue={["docs"]}
    >
      <AccordionItem value="docs">
        <AccordionHeader>
          <AccordionTrigger>Documentation</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          <Accordion
            onValueChange={(value) => outcome(value, "accordion 2")} // @outcome
            size="sm"
          >
            <AccordionItem value="start">
              <AccordionHeader as="h4">
                <AccordionTrigger>Getting started</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>Install, then add the registry.</AccordionPanel>
            </AccordionItem>
            <AccordionItem value="theming">
              <AccordionHeader as="h4">
                <AccordionTrigger>Theming</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>Colors, radius and motion come from tokens.</AccordionPanel>
            </AccordionItem>
          </Accordion>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="api">
        <AccordionHeader>
          <AccordionTrigger>API</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>Every part is a plain element you can style.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
