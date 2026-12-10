import { Notification01Icon, Tag01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

// The text names the toggle, so the label stays the same in both states.
export default function ToggleIconTextExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline">
        <Icon icon={Notification01Icon} />
        Notifications
      </Toggle>
      <Toggle variant="outline" defaultPressed>
        <Icon icon={Tag01Icon} />
        Tagged
      </Toggle>
    </div>
  );
}
