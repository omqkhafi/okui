import { Home01Icon } from "@hugeicons/core-free-icons";
import { Breadcrumb } from "@/components/okui/breadcrumb";

// Past `maxItems` the middle of the path goes behind a gap, which opens the hidden steps as a menu. Tab to the gap,
// press Enter, move with the arrow keys and press Enter to follow one. Escape closes it.
export default function BreadcrumbCollapseExample() {
  return (
    <Breadcrumb
      maxItems={4}
      items={[
        { label: "الرئيسية", href: "#home", icon: Home01Icon },
        { label: "الفهرس", href: "#catalog" },
        { label: "الإلكترونيات", href: "#electronics" },
        { label: "الحواسيب", href: "#computers" },
        { label: "الحواسيب المحمولة", href: "#laptops" },
        { label: "الأجهزة الخفيفة", href: "#ultrabooks" },
        { label: "الطراز 14" },
      ]}
    />
  );
}
