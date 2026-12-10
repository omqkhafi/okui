import { Breadcrumb } from "@/components/okui/breadcrumb";

const long = [
  { label: "Home", href: "#home" },
  { label: "Quarterly reports for the whole company", href: "#reports" },
  { label: "Annual planning workshop notes, second draft" },
];

// `truncate` cuts a long step with an ellipsis, 12rem wide by default, or as wide as the string you pass.
// While a label is cut, a tooltip shows all of it, on hover and on keyboard focus; a label that fits has none.
export default function BreadcrumbTruncateExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Breadcrumb aria-label="Default width" truncate items={long} />
      <Breadcrumb aria-label="Narrow" truncate="6rem" variant="soft" items={long} />
    </div>
  );
}
