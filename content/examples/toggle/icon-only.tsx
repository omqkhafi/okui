import { BookmarkIcon, Pin02Icon, VolumeMute01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

// An icon-only toggle needs an aria-label, and keeps the same one in both states.
export default function ToggleIconOnlyExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline" aria-label="Bookmark" className="data-pressed:[&_svg]:fill-current">
        <Icon icon={BookmarkIcon} />
      </Toggle>
      <Toggle variant="outline" aria-label="Pin">
        <Icon icon={Pin02Icon} />
      </Toggle>
      <Toggle variant="outline" aria-label="Mute" defaultPressed>
        <Icon icon={VolumeMute01Icon} />
      </Toggle>
    </div>
  );
}
