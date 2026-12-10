"use client";

import { Tree, type TreeNode } from "@/components/okui/tree";
import { useOutcome } from "@/docs/outcome"; // @outcome

const folders: TreeNode[] = [
  {
    value: "inbox",
    label: "الوارد",
    children: [
      { value: "updates", label: "التحديثات" },
      { value: "forums", label: "المنتديات" },
      { value: "promotions", label: "العروض" },
    ],
  },
  {
    value: "projects",
    label: "المشاريع",
    children: [
      { value: "website", label: "الموقع" },
      { value: "mobile", label: "تطبيق الجوال" },
    ],
  },
  { value: "archive", label: "الأرشيف" },
  { value: "trash", label: "المحذوفات" },
];

// The value is a list. Ctrl or Cmd with a click adds one row, Shift extends a range, and Ctrl or Cmd
// with A selects every row that shows. `expandOnPress={false}` leaves opening to the arrow and the
// arrow keys, so pressing Inbox selects it without closing it.
export default function TreeMultipleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="المجلدات"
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
