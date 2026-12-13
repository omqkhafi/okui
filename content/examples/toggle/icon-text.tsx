import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { BellIcon } from "@/lib/okui/icons/bell";
import { TagIcon } from "@/lib/okui/icons/tag";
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
        <Icon icon={BellIcon} />
        Notifications
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 2")} // @outcome
        variant="outline"
        defaultPressed
      >
        <Icon icon={TagIcon} />
        Tagged
      </Toggle>
    </div>
  );
}
