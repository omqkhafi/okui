import { Copy01Icon, Delete02Icon, Edit02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonIconActionsExample() {
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-(--ok-radius-control) border border-border py-1.5 ps-3 pe-1.5">
      <span className="truncate text-sm">التقرير الشهري</span>
      <div className="flex items-center gap-0.5">
        <Button size="icon-sm" variant="ghost" aria-label="نسخ الرابط">
          <Icon icon={Copy01Icon} />
        </Button>
        <Button size="icon-sm" variant="ghost" aria-label="إعادة التسمية">
          <Icon icon={Edit02Icon} />
        </Button>
        <Button size="icon-sm" variant="ghost" aria-label="حذف">
          <Icon icon={Delete02Icon} />
        </Button>
      </div>
    </div>
  );
}
