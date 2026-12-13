"use client";

import {
  ExpandingButtonGroup,
  type ExpandingButtonSize,
} from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { LinkIcon } from "@/lib/okui/icons/link";
import { ShareIcon } from "@/lib/okui/icons/share";

const ITEMS = [
  { id: "copy", label: "Copy", doneLabel: "Copied", icon: <Icon icon={CopyIcon} /> },
  { id: "link", label: "Copy link", doneLabel: "Link copied", icon: <Icon icon={LinkIcon} /> },
  { id: "share", label: "Share", icon: <Icon icon={ShareIcon} /> },
];

const SIZES: ExpandingButtonSize[] = ["sm", "md", "lg"];

// `size` sets the height of the buttons, and the icon and text follow it.
export default function ExpandingButtonGroupSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {SIZES.map((size) => (
        <ExpandingButtonGroup key={size} aria-label={`Share, ${size}`} size={size} items={ITEMS} />
      ))}
    </div>
  );
}
