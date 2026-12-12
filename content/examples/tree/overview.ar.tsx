import { Tree, type TreeNode } from "@/components/okui/tree";

const files: TreeNode[] = [
  {
    value: "docs",
    label: "المستندات",
    children: [
      {
        value: "docs/contracts",
        label: "العقود",
        children: [
          { value: "docs/contracts/lease", label: "عقد الإيجار.pdf" },
          { value: "docs/contracts/services", label: "عقد الخدمات.pdf" },
        ],
      },
      { value: "docs/report", label: "التقرير السنوي.pdf" },
    ],
  },
  {
    value: "photos",
    label: "الصور",
    children: [{ value: "photos/trip", label: "رحلة العيد.jpg" }],
  },
  { value: "notes", label: "ملاحظات.txt" },
  { value: "readme", label: "اقرأني.md" },
];

// `items` is the whole hierarchy as data. The tree draws the rows, opens a branch with the arrow
// or the row, and keeps one tab stop: Tab enters once, and the arrow keys move between the rows.
export default function TreeOverviewExample() {
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="ملفات المشروع"
        items={files}
        icons
        defaultExpanded={["docs"]}
        defaultValue="docs/report"
      />
    </div>
  );
}
