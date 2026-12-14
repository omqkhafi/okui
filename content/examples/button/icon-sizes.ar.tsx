import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";

const SIZES = ["icon-xs", "icon-sm", "icon", "icon-lg", "icon-xl", "icon-2xl"] as const;

export default function ButtonIconSizesExample() {
  return (
    <div className="flex flex-wrap items-end justify-center gap-4">
      {SIZES.map((size) => (
        <figure key={size} className="flex flex-col items-center gap-2">
          <Button size={size} variant="secondary" aria-label={`إضافة (${size})`}>
            <Icon icon={AddIcon} />
          </Button>
          <figcaption>
            <code dir="ltr" className="text-xs text-muted-foreground">
              {size}
            </code>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
