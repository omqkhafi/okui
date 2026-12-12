import { Breadcrumb } from "@/components/okui/breadcrumb";

const path = [
  { label: "الرئيسية", href: "#home" },
  { label: "المكونات", href: "#components" },
  { label: "مسار التنقل" },
];

// `separator` is a chevron by default, which turns with the page direction. A slash and a dot do not turn, and
// anything of your own fits too. The separators are hidden from assistive technology.
export default function BreadcrumbSeparatorsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="سهم" items={path} />
      <Breadcrumb aria-label="شرطة مائلة" separator="slash" items={path} />
      <Breadcrumb aria-label="نقطة" separator="dot" items={path} />
      <Breadcrumb aria-label="مخصص" separator="›" items={path} />
    </div>
  );
}
