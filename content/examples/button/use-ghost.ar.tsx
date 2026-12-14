import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { MoreHorizontalIcon } from "@/lib/okui/icons/more-horizontal";

export default function ButtonUseGhostExample() {
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-lg bg-muted/50 py-2 ps-4 pe-2">
      <p className="truncate text-sm">التقرير الربعي.pdf</p>
      <div className="flex gap-1">
        <Button variant="ghost" size="sm">
          إعادة تسمية
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="إجراءات أخرى">
          <Icon icon={MoreHorizontalIcon} />
        </Button>
      </div>
    </div>
  );
}
