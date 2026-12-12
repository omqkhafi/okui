import { Breadcrumb } from "@/components/okui/breadcrumb";

const deep = [
  { label: "Home", href: "#home" },
  { label: "Catalog", href: "#catalog" },
  { label: "Electronics", href: "#electronics" },
  { label: "Computers", href: "#computers" },
  { label: "Laptops", href: "#laptops" },
  { label: "Model 14" },
];

// A long path `wrap`s onto more lines by default. `overflow="scroll"` keeps one line and scrolls along it,
// opening on the end, where the page you are on is.
export default function BreadcrumbOverflowExample() {
  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-6">
      <Breadcrumb aria-label="Wrapping" overflow="wrap" items={deep} />
      <Breadcrumb aria-label="Scrolling" overflow="scroll" items={deep} />
    </div>
  );
}
