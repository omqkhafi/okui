import { Icon } from "@/components/okui/icon";
import { Tree, type TreeNode } from "@/components/okui/tree";
import { ArchiveIcon } from "@/lib/okui/icons/archive";
import { FolderOpenIcon } from "@/lib/okui/icons/folder-open";
import { InboxIcon } from "@/lib/okui/icons/inbox";
import { MailIcon } from "@/lib/okui/icons/mail";
import { SendIcon } from "@/lib/okui/icons/send";
import { TrashIcon } from "@/lib/okui/icons/trash";

// An item may bring its own `icon`, an `openIcon` for when a branch is open, and `end`, which sits at
// the end of the row. Icons are decoration: the text is the name of the row.
const mailboxes: TreeNode[] = [
  { value: "inbox", label: "الوارد", icon: <Icon icon={InboxIcon} />, end: 12 },
  { value: "sent", label: "المرسل", icon: <Icon icon={SendIcon} /> },
  {
    value: "labels",
    label: "التصنيفات",
    icon: <Icon icon={MailIcon} />,
    openIcon: <Icon icon={FolderOpenIcon} />,
    children: [
      { value: "work", label: "العمل", end: 3 },
      { value: "family", label: "العائلة" },
    ],
  },
  { value: "archive", label: "الأرشيف", icon: <Icon icon={ArchiveIcon} /> },
  { value: "trash", label: "المحذوفات", icon: <Icon icon={TrashIcon} />, end: 2 },
];

export default function TreeIconsExample() {
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="صناديق البريد"
        items={mailboxes}
        defaultExpanded={["labels"]}
        defaultValue="inbox"
      />
    </div>
  );
}
