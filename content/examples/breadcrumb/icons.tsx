import { Breadcrumb } from "@/components/okui/breadcrumb";
import { FileIcon } from "@/lib/okui/icons/file";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { FolderOpenIcon } from "@/lib/okui/icons/folder-open";
import { HomeIcon } from "@/lib/okui/icons/home";

// An `icon` goes before the label. It is sized from the size of the breadcrumb and hidden from screen readers.
export default function BreadcrumbIconsExample() {
  return (
    <Breadcrumb
      items={[
        { label: "Home", href: "#home", icon: HomeIcon },
        { label: "Projects", href: "#projects", icon: FolderIcon },
        { label: "Launch", href: "#launch", icon: FolderOpenIcon },
        { label: "Plan", icon: FileIcon },
      ]}
    />
  );
}
