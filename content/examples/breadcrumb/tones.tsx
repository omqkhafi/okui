import { Breadcrumb } from "@/components/okui/breadcrumb";

const path = [
  { label: "Home", href: "#home" },
  { label: "Components", href: "#components" },
  { label: "Breadcrumb" },
];

// `tone` is `muted` (default), which keeps the links quiet, or `primary`, which colors them.
// The page you are on is the strongest step in both.
export default function BreadcrumbTonesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="Muted text" tone="muted" items={path} />
      <Breadcrumb aria-label="Primary text" tone="primary" items={path} />
      <Breadcrumb aria-label="Muted soft" variant="soft" tone="muted" items={path} />
      <Breadcrumb aria-label="Primary soft" variant="soft" tone="primary" items={path} />
    </div>
  );
}
