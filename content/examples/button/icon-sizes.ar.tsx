import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";

const SIZES = ["icon-xs", "icon-sm", "icon", "icon-lg", "icon-xl", "icon-2xl"] as const;

export default function ButtonIconSizesExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {SIZES.map((size) => (
        <Button key={size} size={size} variant="secondary" aria-label={`إضافة (${size})`}>
          <Icon icon={AddIcon} />
        </Button>
      ))}
    </div>
  );
}
