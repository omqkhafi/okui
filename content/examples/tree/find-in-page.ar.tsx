import { Tree, type TreeNode } from "@/components/okui/tree";

const bodies: TreeNode[] = [
  {
    value: "planets",
    label: "الكواكب",
    children: [
      { value: "mercury", label: "عطارد" },
      { value: "venus", label: "الزهرة" },
      { value: "earth", label: "الأرض", children: [{ value: "moon", label: "القمر" }] },
      {
        value: "mars",
        label: "المريخ",
        children: [
          { value: "phobos", label: "فوبوس" },
          { value: "deimos", label: "ديموس" },
        ],
      },
    ],
  },
  {
    value: "dwarf-planets",
    label: "الكواكب القزمة",
    children: [
      { value: "ceres", label: "سيريس" },
      { value: "pluto", label: "بلوتو", children: [{ value: "charon", label: "شارون" }] },
    ],
  },
];

// `hiddenUntilFound` keeps closed groups in the page, so the browser's Find in page can match their
// text and open the branches that hold it. Look for Phobos with Ctrl or Cmd and F.
export default function TreeFindInPageExample() {
  return (
    <div className="w-72 max-w-full">
      <Tree aria-label="المجموعة الشمسية" items={bodies} hiddenUntilFound />
    </div>
  );
}
