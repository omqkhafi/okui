import { BookmarkIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function ToggleContextCardExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <article className="flex w-full max-w-sm items-start justify-between gap-4 rounded-(--ok-radius-surface) border border-border p-4">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium">رموز التصميم</h3>
        <p className="text-sm text-muted-foreground">الألوان والمسافات والزوايا في مكان واحد.</p>
      </div>
      <Toggle
        onPressedChange={outcome} // @outcome
        size="sm"
        aria-label="حفظ لوقت لاحق"
        className="data-pressed:[&_svg]:fill-current"
      >
        <Icon icon={BookmarkIcon} />
      </Toggle>
    </article>
  );
}
