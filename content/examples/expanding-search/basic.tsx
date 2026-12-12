"use client";

import { ExpandingSearch, type ExpandingSearchItem } from "@/components/okui/expanding-search";
import { Icon } from "@/components/okui/icon";
import { FileIcon } from "@/lib/okui/icons/file";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS: ExpandingSearchItem[] = [
  {
    id: "p1",
    title: "Mobile onboarding",
    meta: "Growth · due Nov 3",
    group: "Projects",
    icon: <Icon icon={FolderIcon} />,
  },
  {
    id: "p2",
    title: "Arc website",
    meta: "Design · updated today",
    group: "Projects",
    icon: <Icon icon={FolderIcon} />,
  },
  {
    id: "d1",
    title: "Pricing page copy",
    meta: "Marketing · edited Sep 20",
    group: "Docs",
    keywords: ["plans"],
    icon: <Icon icon={FileIcon} />,
  },
  {
    id: "d2",
    title: "Motion tokens",
    meta: "Design system",
    group: "Docs",
    keywords: ["spring", "easing"],
    icon: <Icon icon={FileIcon} />,
  },
];

// Results with a `group` are listed under its heading. `onSelect` gets the item that was chosen; the
// text is then cleared and the field folds back into the button.
export default function ExpandingSearchBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingSearch
      label="Search projects and docs"
      items={ITEMS}
      onSelect={outcome} // @outcome
    />
  );
}
