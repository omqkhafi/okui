import { Search01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";

// Every icon takes the token stroke, 1.5, from `--ok-icon-stroke`. `strokeWidth` sets it for one
// icon. To change it for a whole area, set the token on a parent.
const widths = [1, 1.5, 2, 2.5];

export default function IconStrokeExample() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-end justify-center gap-8">
        {widths.map((width) => (
          <figure key={width} className="flex flex-col items-center gap-3">
            <Icon icon={Search01Icon} size={32} strokeWidth={width} />
            <figcaption className="text-xs text-muted-foreground tabular-nums">{width}</figcaption>
          </figure>
        ))}
      </div>
      <div className="flex items-center gap-3 [--ok-icon-stroke:2]">
        <Icon icon={Search01Icon} size={32} />
        <Icon icon={Search01Icon} size={32} />
        <Icon icon={Search01Icon} size={32} />
      </div>
    </div>
  );
}
