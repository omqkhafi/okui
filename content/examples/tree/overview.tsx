import { Tree, type TreeNode } from "@/components/okui/tree";

const files: TreeNode[] = [
  {
    value: "src",
    label: "src",
    children: [
      { value: "src/index.ts", label: "index.ts" },
      {
        value: "src/lib",
        label: "lib",
        children: [
          { value: "src/lib/format.ts", label: "format.ts" },
          { value: "src/lib/parse.ts", label: "parse.ts" },
        ],
      },
    ],
  },
  { value: "public", label: "public", children: [{ value: "public/logo.svg", label: "logo.svg" }] },
  { value: "package.json", label: "package.json" },
  { value: "README.md", label: "README.md" },
];

// `items` is the whole hierarchy as data. The tree draws the rows, opens a branch with the arrow
// or the row, and keeps one tab stop: Tab enters once, and the arrow keys move between the rows.
export default function TreeOverviewExample() {
  return (
    <div className="w-72 max-w-full">
      <Tree
        aria-label="Project files"
        items={files}
        icons
        defaultExpanded={["src"]}
        defaultValue="src/index.ts"
      />
    </div>
  );
}
