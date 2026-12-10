import { Breadcrumb } from "@/components/okui/breadcrumb";

const deep = [
  { label: "الرئيسية", href: "#home" },
  { label: "الفهرس", href: "#catalog" },
  { label: "الإلكترونيات", href: "#electronics" },
  { label: "الحواسيب", href: "#computers" },
  { label: "الحواسيب المحمولة", href: "#laptops" },
  { label: "الطراز 14" },
];

// `itemsBeforeCollapse` and `itemsAfterCollapse` choose how many steps stay at each end: 1 and 2 by default.
// A fold always hides at least two steps, since a gap that hides one takes the room of the step.
export default function BreadcrumbCollapseRangeExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb
        aria-label="اثنان قبل وواحد بعد"
        maxItems={4}
        itemsBeforeCollapse={2}
        itemsAfterCollapse={1}
        items={deep}
      />
      <Breadcrumb
        aria-label="لا شيء قبل وثلاثة بعد"
        maxItems={4}
        itemsBeforeCollapse={0}
        itemsAfterCollapse={3}
        items={deep}
      />
    </div>
  );
}
