import { Breadcrumb } from "@/components/okui/breadcrumb";

const path = [
  { label: "الرئيسية", href: "#home" },
  { label: "المكونات", href: "#components" },
  { label: "مسار التنقل" },
];

// `variant` is `text` (default), `soft` with a background, or `outline` with an edge. `shape="pill"` rounds every step
// fully; otherwise the corners come from the radius of the theme.
export default function BreadcrumbVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="نص" variant="text" items={path} />
      <Breadcrumb aria-label="خلفية" variant="soft" items={path} />
      <Breadcrumb aria-label="إطار" variant="outline" items={path} />
      <Breadcrumb aria-label="خلفية مستديرة" variant="soft" shape="pill" items={path} />
      <Breadcrumb aria-label="إطار مستدير" variant="outline" shape="pill" items={path} />
    </div>
  );
}
