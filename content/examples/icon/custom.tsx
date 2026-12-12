import * as React from "react";

import { Icon } from "@/components/okui/icon";

type IconData = React.ComponentProps<typeof Icon>["icon"];

// Any icon in the Hugeicons data format works: a list of `[tag, attributes]` pairs. Draw with
// `currentColor` so it takes the text color, and give every element a `key`. It follows the stroke
// token and the size like the rest.
const spark: IconData = [
  [
    "path",
    {
      d: "M12 3L13.8 9.2L20 11L13.8 12.8L12 19L10.2 12.8L4 11L10.2 9.2L12 3Z",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeWidth: "1.5",
      key: "0",
    },
  ],
  [
    "path",
    {
      d: "M19 17V21M17 19H21",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeWidth: "1.5",
      key: "1",
    },
  ],
];

export default function IconCustomExample() {
  return (
    <div className="flex items-center gap-6">
      <Icon icon={spark} size={32} />
      <Icon icon={spark} size={32} className="text-primary" />
      <span className="flex items-center gap-2 text-sm">
        <Icon icon={spark} />
        Generate a summary
      </span>
    </div>
  );
}
