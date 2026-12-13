import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { BellIcon } from "@/lib/okui/icons/bell";
import { BookmarkIcon } from "@/lib/okui/icons/bookmark";
import { HeartIcon } from "@/lib/okui/icons/heart";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A pressed toggle gets the accent fill and a strong edge. Icon-only ones keep an aria-label.
export default function ToggleOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle
        onPressedChange={(value) => outcome(value, "Bookmark")} // @outcome
        aria-label="Bookmark"
        className="data-pressed:[&_svg]:fill-current"
      >
        <Icon icon={BookmarkIcon} />
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "Favorite")} // @outcome
        variant="outline"
        aria-label="Favorite"
        defaultPressed
        className="data-pressed:[&_svg]:fill-current"
      >
        <Icon icon={HeartIcon} />
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle")} // @outcome
        variant="outline"
      >
        <Icon icon={BellIcon} />
        Notify me
      </Toggle>
    </div>
  );
}
