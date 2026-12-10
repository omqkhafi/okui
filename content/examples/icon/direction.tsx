import { ArrowLeft01Icon, ArrowRight01Icon, PlayIcon, ReplyIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";

const label = "text-sm text-muted-foreground";

// In an Arabic page, `auto` mirrors an arrow, a chevron, undo and redo, and a send or reply icon,
// so "next" still points forward. `never` keeps the icon as drawn, for a thing that has a fixed
// direction, such as a chart that always reads from one side or a media timeline.
export default function IconDirectionExample() {
  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4">
      <span className="flex items-center gap-3">
        <Icon icon={ArrowLeft01Icon} size={24} />
        <Icon icon={ArrowRight01Icon} size={24} />
        <Icon icon={ReplyIcon} size={24} />
      </span>
      <span className={label}>Back, next and reply mirror with the page.</span>
      <span className="flex items-center gap-3">
        <Icon icon={ArrowRight01Icon} size={24} flip="never" />
        <Icon icon={PlayIcon} size={24} />
      </span>
      <span className={label}>A fixed arrow, and a media icon that never mirrors.</span>
    </div>
  );
}
