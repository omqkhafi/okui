import { Breadcrumb } from "@/components/okui/breadcrumb";

const path = [
  { label: "Home", href: "#home" },
  { label: "Components", href: "#components" },
  { label: "Breadcrumb" },
];

// `variant` is `text` (default), `soft` with a background, or `outline` with an edge. `shape="pill"` rounds every step
// fully; otherwise the corners come from the radius of the theme.
export default function BreadcrumbVariantsExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="Text" variant="text" items={path} />
      <Breadcrumb aria-label="Soft" variant="soft" items={path} />
      <Breadcrumb aria-label="Outline" variant="outline" items={path} />
      <Breadcrumb aria-label="Soft pill" variant="soft" shape="pill" items={path} />
      <Breadcrumb aria-label="Outline pill" variant="outline" shape="pill" items={path} />
    </div>
  );
}
