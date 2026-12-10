"use client";

import { File01Icon, Folder01Icon } from "@hugeicons/core-free-icons";

import { ExpandingSearch, type ExpandingSearchItem } from "@/components/okui/expanding-search";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS: ExpandingSearchItem[] = [
  {
    id: "p1",
    title: "Mobile onboarding",
    meta: "Growth · due Nov 3",
    group: "Projects",
    icon: <Icon icon={Folder01Icon} />,
  },
  {
    id: "p2",
    title: "Arc website",
    meta: "Design · updated today",
    group: "Projects",
    icon: <Icon icon={Folder01Icon} />,
  },
  {
    id: "d1",
    title: "Pricing page copy",
    meta: "Marketing · edited Sep 20",
    group: "Docs",
    keywords: ["plans"],
    icon: <Icon icon={File01Icon} />,
  },
  {
    id: "d2",
    title: "Motion tokens",
    meta: "Design system",
    group: "Docs",
    keywords: ["spring", "easing"],
    icon: <Icon icon={File01Icon} />,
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
