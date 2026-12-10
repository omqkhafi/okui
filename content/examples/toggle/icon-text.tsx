import { Notification01Icon, Tag01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The text names the toggle, so the label stays the same in both states.
export default function ToggleIconTextExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle")} // @outcome
        variant="outline"
      >
        <Icon icon={Notification01Icon} />
        Notifications
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 2")} // @outcome
        variant="outline"
        defaultPressed
      >
        <Icon icon={Tag01Icon} />
        Tagged
      </Toggle>
    </div>
  );
}
