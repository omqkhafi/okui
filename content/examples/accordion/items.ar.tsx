import { Accordion } from "@/components/okui/accordion";

// `items` writes the same parts as data, for a list of questions. Each item takes a value, a title,
// an optional description and icon, its content, and `disabled`.
export default function AccordionItemsExample() {
  return (
    <Accordion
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
