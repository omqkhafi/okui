import { Breadcrumb } from "@/components/okui/breadcrumb";

const path = [
  { label: "الرئيسية", href: "#home" },
  { label: "المكونات", href: "#components" },
  { label: "مسار التنقل" },
];

// `size` sets the text, the icons and the height of the steps: `sm`, `md` (default) and `lg`.
// The height comes from the control tokens, so a breadcrumb sits level with the buttons of its size.
export default function BreadcrumbSizesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="صغير" size="sm" variant="soft" items={path} />
      <Breadcrumb aria-label="متوسط" size="md" variant="soft" items={path} />
      <Breadcrumb aria-label="كبير" size="lg" variant="soft" items={path} />
    </div>
  );
}
