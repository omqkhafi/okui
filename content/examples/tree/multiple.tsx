"use client";

import { Tree, type TreeNode } from "@/components/okui/tree";
import { useOutcome } from "@/docs/outcome"; // @outcome

const folders: TreeNode[] = [
  {
    value: "inbox",
    label: "Inbox",
    children: [
      { value: "updates", label: "Updates" },
      { value: "forums", label: "Forums" },
      { value: "promotions", label: "Promotions" },
    ],
  },
  {
    value: "projects",
    label: "Projects",
    children: [
      { value: "website", label: "Website" },
      { value: "mobile", label: "Mobile app" },
    ],
  },
  { value: "archive", label: "Archive" },
  { value: "trash", label: "Trash" },
];

// The value is a list. Ctrl or Cmd with a click adds one row, Shift extends a range, and Ctrl or Cmd
// with A selects every row that shows. `expandOnPress={false}` leaves opening to the arrow and the
// arrow keys, so pressing Inbox selects it without closing it.
export default function TreeMultipleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="Folders"
        items={folders}
        mode="multiple"
        defaultValue={["updates", "website"]}
        onValueChange={outcome} // @outcome
        expandOnPress={false}
        defaultExpanded={["inbox", "projects"]}
      />
    </div>
  );
}
