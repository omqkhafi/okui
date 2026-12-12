import { Tree, type TreeNode } from "@/components/okui/tree";

const bodies: TreeNode[] = [
  {
    value: "planets",
    label: "Planets",
    children: [
      { value: "mercury", label: "Mercury" },
      { value: "venus", label: "Venus" },
      { value: "earth", label: "Earth", children: [{ value: "moon", label: "The Moon" }] },
      {
        value: "mars",
        label: "Mars",
        children: [
          { value: "phobos", label: "Phobos" },
          { value: "deimos", label: "Deimos" },
        ],
      },
    ],
  },
  {
    value: "dwarf-planets",
    label: "Dwarf planets",
    children: [
      { value: "ceres", label: "Ceres" },
      { value: "pluto", label: "Pluto", children: [{ value: "charon", label: "Charon" }] },
    ],
  },
];

// `hiddenUntilFound` keeps closed groups in the page, so the browser's Find in page can match their
// text and open the branches that hold it. Look for Phobos with Ctrl or Cmd and F.
export default function TreeFindInPageExample() {
  return (
    <div className="w-72 max-w-full">
      <Tree aria-label="Solar system" items={bodies} hiddenUntilFound />
    </div>
  );
}
