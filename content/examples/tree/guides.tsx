import { Tree, type TreeNode } from "@/components/okui/tree";

const files: TreeNode[] = [
  {
    value: "app",
    label: "app",
    children: [
      { value: "app/layout.tsx", label: "layout.tsx" },
      { value: "app/page.tsx", label: "page.tsx" },
      {
        value: "app/settings",
        label: "settings",
        children: [
          { value: "app/settings/page.tsx", label: "page.tsx" },
          {
            value: "app/settings/profile",
            label: "profile",
            children: [{ value: "app/settings/profile/page.tsx", label: "page.tsx" }],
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
        aria-label="Files"
        items={files}
        guides
        icons
        defaultExpanded={["app", "app/settings", "app/settings/profile"]}
      />
    </div>
  );
}
