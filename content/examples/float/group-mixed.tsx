import { Button } from "@/components/okui/button";
import { FloatGroup } from "@/components/okui/float";
import { Icon } from "@/components/okui/icon";
import { BellIcon } from "@/lib/okui/icons/bell";
import { SearchIcon } from "@/lib/okui/icons/search";

// A group holds anything: a chip and two buttons, side by side along the line.
export default function FloatGroupMixedExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <FloatGroup
        anchor="container"
        position="top-end"
        direction="start"
        aria-label="Quick actions"
      >
        <Button size="icon" variant="secondary" aria-label="Search">
          <Icon icon={SearchIcon} />
        </Button>
        <Button size="icon" variant="secondary" aria-label="Notifications">
          <Icon icon={BellIcon} />
        </Button>
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          3 new
        </span>
      </FloatGroup>
    </div>
  );
}
