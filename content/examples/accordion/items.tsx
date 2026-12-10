import { Accordion } from "@/components/okui/accordion";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `items` writes the same parts as data, for a list of questions. Each item takes a value, a title,
// an optional description and icon, its content, and `disabled`.
export default function AccordionItemsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={outcome} // @outcome
      variant="outline"
      className="w-full max-w-md"
      defaultValue={["delivery"]}
      items={[
        {
          value: "delivery",
          title: "When does it arrive?",
          description: "Usually within a week",
          content: "Orders placed before noon ship the same day.",
        },
        {
          value: "tracking",
          title: "Can I track it?",
          content: "Every parcel has a tracking link by email.",
        },
        {
          value: "gift",
          title: "Gift wrapping",
          content: "Not available for this order.",
          disabled: true,
        },
      ]}
    />
  );
}
