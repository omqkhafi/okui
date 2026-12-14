import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { BellIcon } from "@/lib/okui/icons/bell";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { StarIcon } from "@/lib/okui/icons/star";

// The heights are the Button's: 28, 32 and 36 px. An icon-only toggle is a square of the same size and
// needs a name. A directional icon, such as the chevron, flips in RTL on its own.
export default function ToggleSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {(
        [
          ["sm", "Small star"],
          ["default", "Default star"],
          ["lg", "Large star"],
        ] as const
      ).map(([size, name]) => (
        <div key={size} className="flex items-center gap-2">
          <code dir="ltr" className="w-16 text-xs text-muted-foreground">
            {size}
          </code>
          <Toggle variant="soft" size={size} aria-label={name}>
            <Icon icon={StarIcon} />
          </Toggle>
          <Toggle variant="soft" size={size}>
            <Icon icon={BellIcon} />
            Notifications
          </Toggle>
          <Toggle variant="soft" size={size}>
            Next
            <Icon icon={ChevronRightIcon} />
          </Toggle>
        </div>
      ))}
    </div>
  );
}
