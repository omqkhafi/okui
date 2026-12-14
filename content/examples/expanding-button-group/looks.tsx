"use client";

import { ExpandingButtonGroup } from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { LinkIcon } from "@/lib/okui/icons/link";
import { ShareIcon } from "@/lib/okui/icons/share";

const ITEMS = [
  { id: "copy", label: "Copy", doneLabel: "Copied", icon: <Icon icon={CopyIcon} /> },
  { id: "link", label: "Copy link", doneLabel: "Link copied", icon: <Icon icon={LinkIcon} /> },
  { id: "share", label: "Share", icon: <Icon icon={ShareIcon} /> },
];

// `variant` is the look of the buttons: a light fill (the default), an edge, or flat. The open one
// is filled in all three, so the label and the place you are at read together.
export default function ExpandingButtonGroupLooksExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ExpandingButtonGroup aria-label="Share, filled" variant="secondary" items={ITEMS} />
      <ExpandingButtonGroup aria-label="Share, outlined" variant="secondary" items={ITEMS} />
      <ExpandingButtonGroup aria-label="Share, flat" variant="ghost" items={ITEMS} />
    </div>
  );
}
