import { Breadcrumb } from "@/components/okui/breadcrumb";

const long = [
  { label: "الرئيسية", href: "#home" },
  { label: "التقارير الفصلية لجميع أقسام الشركة", href: "#reports" },
  { label: "ملاحظات ورشة التخطيط السنوي، المسودة الثانية" },
];

// `truncate` cuts a long step with an ellipsis, 12rem wide by default, or as wide as the string you pass.
// While a label is cut, a tooltip shows all of it, on hover and on keyboard focus; a label that fits has none.
export default function BreadcrumbTruncateExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="العرض الافتراضي" truncate items={long} />
      <Breadcrumb aria-label="ضيق" truncate="6rem" variant="soft" items={long} />
    </div>
  );
}
