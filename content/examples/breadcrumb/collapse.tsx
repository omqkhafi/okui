import { Home01Icon } from "@hugeicons/core-free-icons";
import { Breadcrumb } from "@/components/okui/breadcrumb";

// Past `maxItems` the middle of the path goes behind a gap, which opens the hidden steps as a menu. Tab to the gap,
// press Enter, move with the arrow keys and press Enter to follow one. Escape closes it.
export default function BreadcrumbCollapseExample() {
  return (
    <Breadcrumb
      maxItems={4}
      items={[
        { label: "Home", href: "#home", icon: Home01Icon },
        { label: "Catalog", href: "#catalog" },
        { label: "Electronics", href: "#electronics" },
        { label: "Computers", href: "#computers" },
        { label: "Laptops", href: "#laptops" },
        { label: "Ultrabooks", href: "#ultrabooks" },
        { label: "Model 14" },
      ]}
    />
  );
}
