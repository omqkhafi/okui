import { Tree, type TreeNode } from "@/components/okui/tree";

const files: TreeNode[] = [
  {
    value: "docs",
    label: "المستندات",
    children: [
      { value: "docs/report", label: "التقرير.pdf" },
      {
        value: "docs/contracts",
        label: "العقود",
        children: [{ value: "docs/contracts/lease", label: "عقد الإيجار.pdf" }],
      },
    ],
  },
  { value: "notes", label: "ملاحظات.txt" },
];

const sizes = { sm: "صغير", default: "افتراضي", lg: "كبير" } as const;

// `size` sets the height of a row, its icons and the indent of a level: `sm`, `default` or `lg`.
// On a touch screen a row is never shorter than 44 px.
export default function TreeSizesExample() {
  return (
    <div className="flex flex-wrap gap-8">
      {(["sm", "default", "lg"] as const).map((size) => (
        <div key={size} className="w-52 max-w-full">
          <Tree
            aria-label={`الملفات، ${sizes[size]}`}
            size={size}
            items={files}
            icons
            defaultExpanded={["docs", "docs/contracts"]}
          />
        </div>
      ))}
    </div>
  );
}
