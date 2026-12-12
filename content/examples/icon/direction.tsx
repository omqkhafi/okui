import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { PlayIcon } from "@/lib/okui/icons/play";
import { ReplyIcon } from "@/lib/okui/icons/reply";

const label = "text-sm text-muted-foreground";

// In an Arabic page, `auto` mirrors an arrow, a chevron, undo and redo, and a send or reply icon,
// so "next" still points forward. `never` keeps the icon as drawn, for a thing that has a fixed
// direction, such as a chart that always reads from one side or a media timeline.
export default function IconDirectionExample() {
  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4">
      <span className="flex items-center gap-3">
        <Icon icon={ChevronLeftIcon} size={24} />
        <Icon icon={ChevronRightIcon} size={24} />
        <Icon icon={ReplyIcon} size={24} />
      </span>
      <span className={label}>Back, next and reply mirror with the page.</span>
      <span className="flex items-center gap-3">
        <Icon icon={ChevronRightIcon} size={24} flip="never" />
        <Icon icon={PlayIcon} size={24} />
      </span>
      <span className={label}>A fixed arrow, and a media icon that never mirrors.</span>
    </div>
  );
}
