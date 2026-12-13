import { Icon } from "@/components/okui/icon";
import { FolderIcon } from "@/lib/okui/icons/folder";
import { HeartIcon } from "@/lib/okui/icons/heart";

// Twotone, Duotone and Bulk have a second tone: the text color, faded. `secondaryColor` replaces
// it, and so do the variables `--ok-icon-secondary` and `--ok-icon-secondary-opacity` on a parent.
const variants = ["twotone", "duotone", "bulk"] as const;

export default function IconSecondaryColorExample() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex gap-6">
        {variants.map((variant) => (
          <Icon key={variant} icon={FolderIcon} variant={variant} size={40} />
        ))}
      </div>
      <div className="flex gap-6">
        {variants.map((variant) => (
          <Icon
            key={variant}
            icon={FolderIcon}
            variant={variant}
            size={40}
            secondaryColor="var(--info)"
            className="text-muted-foreground"
          />
        ))}
      </div>
      <div className="flex gap-6 [--ok-icon-secondary-opacity:1] [--ok-icon-secondary:var(--destructive)]">
        {variants.map((variant) => (
          <Icon key={variant} icon={HeartIcon} variant={variant} size={40} />
        ))}
      </div>
    </div>
  );
}
