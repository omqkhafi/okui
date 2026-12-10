"use client";

import { Copy01Icon, Link01Icon, Share08Icon } from "@hugeicons/core-free-icons";

import {
  ExpandingButtonGroup,
  type ExpandingButtonSize,
} from "@/components/okui/expanding-button-group";
import { Icon } from "@/components/okui/icon";

const ITEMS = [
  { id: "copy", label: "نسخ", doneLabel: "تم النسخ", icon: <Icon icon={Copy01Icon} /> },
  { id: "link", label: "نسخ الرابط", doneLabel: "تم نسخ الرابط", icon: <Icon icon={Link01Icon} /> },
  { id: "share", label: "مشاركة", icon: <Icon icon={Share08Icon} /> },
];

const SIZES: ExpandingButtonSize[] = ["sm", "md", "lg"];

// `size` sets the height of the buttons, and the icon and text follow it.
export default function ExpandingButtonGroupSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {SIZES.map((size) => (
        <ExpandingButtonGroup key={size} aria-label={`مشاركة، ${size}`} size={size} items={ITEMS} />
      ))}
    </div>
  );
}
