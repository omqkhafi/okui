import { Breadcrumb } from "@/components/okui/breadcrumb";

const deep = [
  { label: "الرئيسية", href: "#home" },
  { label: "الفهرس", href: "#catalog" },
  { label: "الإلكترونيات", href: "#electronics" },
  { label: "الحواسيب", href: "#computers" },
  { label: "الحواسيب المحمولة", href: "#laptops" },
  { label: "الطراز 14" },
];

// A long path `wrap`s onto more lines by default. `overflow="scroll"` keeps one line and scrolls along it,
// opening on the end, where the page you are on is.
export default function BreadcrumbOverflowExample() {
  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-6">
      <Breadcrumb aria-label="يلتف" overflow="wrap" items={deep} />
      <Breadcrumb aria-label="يتمرر" overflow="scroll" items={deep} />
    </div>
  );
}
