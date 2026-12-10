import { Tree, type TreeNode } from "@/components/okui/tree";

const files: TreeNode[] = [
  {
    value: "app",
    label: "التطبيق",
    children: [
      { value: "app/layout", label: "التخطيط.tsx" },
      { value: "app/page", label: "الرئيسية.tsx" },
      {
        value: "app/settings",
        label: "الإعدادات",
        children: [
          { value: "app/settings/page", label: "الصفحة.tsx" },
          {
            value: "app/settings/profile",
            label: "الملف الشخصي",
            children: [{ value: "app/settings/profile/page", label: "الصفحة.tsx" }],
          },
        ],
      },
    ],
  },
  { value: "package.json", label: "package.json" },
];

// `guides` draws a line down each open branch, at the arrow of its parent, so a deep tree stays
// easy to follow. The line follows the page direction.
export default function TreeGuidesExample() {
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="الملفات"
        items={files}
        guides
        icons
        defaultExpanded={["app", "app/settings", "app/settings/profile"]}
      />
    </div>
  );
}
