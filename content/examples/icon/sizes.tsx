import { Icon } from "@/components/okui/icon";
import { BellIcon } from "@/lib/okui/icons/bell";

// `size` is the width and height in pixels. The default is 20.
const sizes = [16, 20, 24, 32, 48];

export default function IconSizesExample() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-8">
      {sizes.map((size) => (
        <figure key={size} className="flex flex-col items-center gap-3">
          <Icon icon={BellIcon} size={size} />
          <figcaption className="text-xs text-muted-foreground tabular-nums">{size}</figcaption>
        </figure>
      ))}
    </div>
  );
}
