import { CodeIcon, File01Icon, Image01Icon, TextFontIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Waterfall, type WaterfallNode } from "@/components/okui/waterfall";

const requests: WaterfallNode[] = [
  { value: "document", label: "/", start: 0, duration: 182, icon: <Icon icon={File01Icon} /> },
  { value: "script", label: "app.js", start: 192, duration: 410, icon: <Icon icon={CodeIcon} /> },
  {
    value: "font",
    label: "inter.woff2",
    start: 300,
    duration: 220,
    icon: <Icon icon={TextFontIcon} />,
  },
  {
    value: "avatar",
    label: "avatar.png",
    start: 860,
    duration: 150,
    icon: <Icon icon={Image01Icon} />,
  },
];

// A span may bring an `icon`, drawn between its arrow and its label. It is decoration: the label is
// the name of the row.
export default function WaterfallIconsExample() {
  return <Waterfall aria-label="الطلبات حسب النوع" items={requests} />;
}
