import { Breadcrumb } from "@/components/okui/breadcrumb";

const path = [
  { label: "Home", href: "#home" },
  { label: "Components", href: "#components" },
  { label: "Breadcrumb" },
];

// `separator` is a chevron by default, which turns with the page direction. A slash and a dot do not turn, and
// anything of your own fits too. The separators are hidden from assistive technology.
export default function BreadcrumbSeparatorsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="Chevron" items={path} />
      <Breadcrumb aria-label="Slash" separator="slash" items={path} />
      <Breadcrumb aria-label="Dot" separator="dot" items={path} />
      <Breadcrumb aria-label="Custom" separator="›" items={path} />
    </div>
  );
}
