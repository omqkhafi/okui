"use client";

import { Copy01Icon, Link01Icon, Share08Icon } from "@hugeicons/core-free-icons";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";

const ITEMS = [
  { id: "copy", label: "Copy", doneLabel: "Copied", icon: <Icon icon={Copy01Icon} /> },
  { id: "link", label: "Copy link", doneLabel: "Link copied", icon: <Icon icon={Link01Icon} /> },
  { id: "share", label: "Share", icon: <Icon icon={Share08Icon} /> },
];

// `variant` is the look of the buttons: a light fill (the default), an edge, or flat. The open one
// is filled in all three, so the label and the place you are at read together.
export default function ExpandingButtonGroupLooksExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ExpandingButtonGroup aria-label="Share, filled" variant="secondary" items={ITEMS} />
      <ExpandingButtonGroup aria-label="Share, outlined" variant="outline" items={ITEMS} />
      <ExpandingButtonGroup aria-label="Share, flat" variant="ghost" items={ITEMS} />
    </div>
  );
}
