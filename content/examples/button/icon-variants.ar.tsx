import {
  Delete02Icon,
  Download01Icon,
  Edit02Icon,
  Search01Icon,
  Share08Icon,
} from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonIconVariantsExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="icon" aria-label="تنزيل">
        <Icon icon={Download01Icon} />
      </Button>
      <Button size="icon" variant="outline" aria-label="بحث">
        <Icon icon={Search01Icon} />
      </Button>
      <Button size="icon" variant="secondary" aria-label="مشاركة">
        <Icon icon={Share08Icon} />
      </Button>
      <Button size="icon" variant="ghost" aria-label="تعديل">
        <Icon icon={Edit02Icon} />
      </Button>
      <Button size="icon" variant="destructive" aria-label="حذف">
        <Icon icon={Delete02Icon} />
      </Button>
    </div>
  );
}
