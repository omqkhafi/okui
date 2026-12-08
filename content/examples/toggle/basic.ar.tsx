import { BookmarkIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

// An icon-only toggle needs an aria-label, and keeps it in both states.
export default function ToggleBasicExample() {
  return (
    <div className="flex items-center gap-3">
      <Toggle aria-label="إشارة مرجعية">
        <Icon icon={BookmarkIcon} />
      </Toggle>
      <Toggle>
        <Icon icon={BookmarkIcon} />
        إشارة مرجعية
      </Toggle>
    </div>
  );
}
