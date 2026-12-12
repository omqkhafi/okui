import { Icon } from "@/components/okui/icon";
import { Waterfall, type WaterfallNode } from "@/components/okui/waterfall";
import { AlphabetIcon } from "@/lib/okui/icons/alphabet";
import { CodeIcon } from "@/lib/okui/icons/code";
import { FileIcon } from "@/lib/okui/icons/file";
import { ImageIcon } from "@/lib/okui/icons/image";

const requests: WaterfallNode[] = [
  { value: "document", label: "/", start: 0, duration: 182, icon: <Icon icon={FileIcon} /> },
  { value: "script", label: "app.js", start: 192, duration: 410, icon: <Icon icon={CodeIcon} /> },
  {
    value: "font",
    label: "inter.woff2",
    start: 300,
    duration: 220,
    icon: <Icon icon={AlphabetIcon} />,
  },
  {
    value: "avatar",
    label: "avatar.png",
    start: 860,
    duration: 150,
    icon: <Icon icon={ImageIcon} />,
  },
];

// A span may bring an `icon`, drawn between its arrow and its label. It is decoration: the label is
// the name of the row.
export default function WaterfallIconsExample() {
  return <Waterfall aria-label="الطلبات حسب النوع" items={requests} />;
}
