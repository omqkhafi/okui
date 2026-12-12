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
        children: [{ value: "src/lib/format.ts", label: "format.ts" }],
      },
    ],
  },
  { value: "package.json", label: "package.json" },
];

// `size` sets the height of a row, its icons and the indent of a level: `sm`, `default` or `lg`.
// On a touch screen a row is never shorter than 44 px.
export default function TreeSizesExample() {
  return (
    <div className="flex flex-wrap gap-8">
      {(["sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="w-52 max-w-full">
          <Tree
            aria-label={`Files, ${size}`}
            size={size}
            items={files}
            icons
            defaultExpanded={["src", "src/lib"]}
          />
        </div>
      ))}
    </div>
  );
}
