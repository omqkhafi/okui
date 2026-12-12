import { Breadcrumb } from "@/components/okui/breadcrumb";

const path = [
  { label: "الرئيسية", href: "#home" },
  { label: "المكونات", href: "#components" },
  { label: "مسار التنقل" },
];

// `tone` is `muted` (default), which keeps the links quiet, or `primary`, which colors them.
// The page you are on is the strongest step in both.
export default function BreadcrumbTonesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="نص هادئ" tone="muted" items={path} />
      <Breadcrumb aria-label="نص ملوّن" tone="primary" items={path} />
      <Breadcrumb aria-label="خلفية هادئة" variant="soft" tone="muted" items={path} />
      <Breadcrumb aria-label="خلفية ملوّنة" variant="soft" tone="primary" items={path} />
    </div>
  );
}
