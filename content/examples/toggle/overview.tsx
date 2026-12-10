import { BookmarkIcon, FavouriteIcon, Notification01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

// A pressed toggle gets the accent fill and a strong edge. Icon-only ones keep an aria-label.
export default function ToggleOverviewExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle aria-label="Bookmark" className="data-pressed:[&_svg]:fill-current">
        <Icon icon={BookmarkIcon} />
      </Toggle>
      <Toggle
        variant="outline"
        aria-label="Favorite"
        defaultPressed
        className="data-pressed:[&_svg]:fill-current"
      >
        <Icon icon={FavouriteIcon} />
      </Toggle>
      <Toggle variant="outline">
        <Icon icon={Notification01Icon} />
        Notify me
      </Toggle>
    </div>
  );
}
