import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/okui/accordion";

// An accordion inside the panel of another. Each has its own value, so opening one never closes the other.
export default function AccordionNestedExample() {
  return (
    <Accordion variant="outline" className="w-full max-w-md" defaultValue={["docs"]}>
      <AccordionItem value="docs">
        <AccordionHeader>
          <AccordionTrigger>التوثيق</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          <Accordion size="sm">
            <AccordionItem value="start">
              <AccordionHeader as="h4">
                <AccordionTrigger>البدء</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>ثبّت، ثم أضف السجل.</AccordionPanel>
            </AccordionItem>
            <AccordionItem value="theming">
              <AccordionHeader as="h4">
                <AccordionTrigger>التخصيص</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>الألوان ونصف القطر والحركة تأتي من الرموز.</AccordionPanel>
            </AccordionItem>
          </Accordion>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="api">
        <AccordionHeader>
          <AccordionTrigger>الواجهة</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>كل جزء عنصر عادي يمكنك تنسيقه.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
