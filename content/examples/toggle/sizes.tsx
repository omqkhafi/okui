import { StarIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

// The heights are the Button's: 28, 32 and 36 px. An icon-only toggle is a square of the same size.
export default function ToggleSizesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Toggle variant="outline" size="sm">
          Small
        </Toggle>
        <Toggle variant="outline">Default</Toggle>
        <Toggle variant="outline" size="lg">
          Large
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Toggle variant="outline" size="sm" aria-label="Small star">
          <Icon icon={StarIcon} />
        </Toggle>
        <Toggle variant="outline" aria-label="Default star">
          <Icon icon={StarIcon} />
        </Toggle>
        <Toggle variant="outline" size="lg" aria-label="Large star">
          <Icon icon={StarIcon} />
        </Toggle>
      </div>
    </div>
  );
}
