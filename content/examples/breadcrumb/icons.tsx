import { File01Icon, Folder01Icon, FolderOpenIcon, Home01Icon } from "@hugeicons/core-free-icons";
import { Breadcrumb } from "@/components/okui/breadcrumb";

// An `icon` goes before the label. It is sized from the size of the breadcrumb and hidden from screen readers.
export default function BreadcrumbIconsExample() {
  return (
    <Breadcrumb
      items={[
        { label: "Home", href: "#home", icon: Home01Icon },
        { label: "Projects", href: "#projects", icon: Folder01Icon },
        { label: "Launch", href: "#launch", icon: FolderOpenIcon },
        { label: "Plan", icon: File01Icon },
      ]}
    />
  );
}
