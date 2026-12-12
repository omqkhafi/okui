import {
  Calendar03Icon,
  File01Icon,
  PackageDeliveredIcon,
  SecurityCheckIcon,
} from "@hugeicons/core-free-icons";

import { Accordion } from "@/components/okui/accordion";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The weighted, bouncy list: one section open at a time, a card for each, the open one filled, and a
// heavy spring that rocks the sections below it as the height travels. It is `variant="cards"` with
// `motion="bouncy"`, and `items` writes it as data.
export default function AccordionBouncyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Accordion
      onValueChange={outcome} // @outcome
      variant="cards"
      motion="bouncy"
      defaultValue={["calendar"]}
      className="w-full max-w-sm"
      items={[
        {
          value: "brief",
          icon: <Icon icon={File01Icon} />,
          title: "ملخص الإصدار",
          content: "اجمع ملاحظات الإطلاق والمسؤولين والمخاطر في تسليم واحد قبل فتح نافذة الإصدار.",
        },
        {
          value: "launch",
          icon: <Icon icon={SecurityCheckIcon} />,
          title: "قائمة الإطلاق",
          content: "تحقق من النص والروابط والتحليلات وخطوات التراجع والموافقات الأخيرة.",
        },
        {
          value: "calendar",
          icon: <Icon icon={Calendar03Icon} />,
          title: "جدول الطرح",
          content: "خطط للإعلانات وفحوص التجهيز وفترات الهدوء على جدول واحد.",
        },
        {
          value: "ship",
          icon: <Icon icon={PackageDeliveredIcon} />,
          title: "شحن النسخة",
          content: "تتبّع النسخة وحالة النشر والموافقة النهائية.",
        },
      ]}
    />
  );
}
