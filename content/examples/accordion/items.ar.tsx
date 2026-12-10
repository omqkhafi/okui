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
          title: "متى يصل؟",
          description: "عادةً خلال أسبوع",
          content: "الطلبات قبل الظهر تُشحن في اليوم نفسه.",
        },
        {
          value: "tracking",
          title: "هل أستطيع تتبعه؟",
          content: "لكل طرد رابط تتبع بالبريد.",
        },
        {
          value: "gift",
          title: "تغليف الهدايا",
          content: "غير متاح لهذا الطلب.",
          disabled: true,
        },
      ]}
    />
  );
}
