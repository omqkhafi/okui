import {
  Archive01Icon,
  Delete02Icon,
  FolderOpenIcon,
  InboxIcon,
  Mail01Icon,
  SentIcon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Tree, type TreeNode } from "@/components/okui/tree";

// An item may bring its own `icon`, an `openIcon` for when a branch is open, and `end`, which sits at
// the end of the row. Icons are decoration: the text is the name of the row.
const mailboxes: TreeNode[] = [
  { value: "inbox", label: "Inbox", icon: <Icon icon={InboxIcon} />, end: 12 },
  { value: "sent", label: "Sent", icon: <Icon icon={SentIcon} /> },
  {
    value: "labels",
    label: "Labels",
    icon: <Icon icon={Mail01Icon} />,
    openIcon: <Icon icon={FolderOpenIcon} />,
    children: [
      { value: "work", label: "Work", end: 3 },
      { value: "family", label: "Family" },
    ],
  },
  { value: "archive", label: "Archive", icon: <Icon icon={Archive01Icon} /> },
  { value: "trash", label: "Trash", icon: <Icon icon={Delete02Icon} />, end: 2 },
];

export default function TreeIconsExample() {
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="Mailboxes"
        items={mailboxes}
        defaultExpanded={["labels"]}
        defaultValue="inbox"
      />
    </div>
  );
}
