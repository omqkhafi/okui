import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { BookmarkIcon } from "@/lib/okui/icons/bookmark";
import { PinIcon } from "@/lib/okui/icons/pin";
import { VolumeMuteIcon } from "@/lib/okui/icons/volume-mute";
import { useOutcome } from "@/docs/outcome"; // @outcome

// An icon-only toggle needs an aria-label, and keeps the same one in both states.
export default function ToggleIconOnlyExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle
        onPressedChange={(value) => outcome(value, "Bookmark")} // @outcome
        variant="outline"
        aria-label="Bookmark"
        className="data-pressed:[&_svg]:fill-current"
      >
        <Icon icon={BookmarkIcon} />
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "Pin")} // @outcome
        variant="outline"
        aria-label="Pin"
      >
        <Icon icon={PinIcon} />
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "Mute")} // @outcome
        variant="outline"
        aria-label="Mute"
        defaultPressed
      >
        <Icon icon={VolumeMuteIcon} />
      </Toggle>
    </div>
  );
}
