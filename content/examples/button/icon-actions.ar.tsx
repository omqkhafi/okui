import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { EditIcon } from "@/lib/okui/icons/edit";
import { TrashIcon } from "@/lib/okui/icons/trash";

export default function ButtonIconActionsExample() {
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 rounded-(--ok-radius-control) border border-border py-1.5 ps-3 pe-1.5">
      <span className="truncate text-sm">التقرير الشهري</span>
      <div className="flex items-center gap-0.5">
        <Button size="icon-sm" variant="ghost" aria-label="نسخ الرابط">
          <Icon icon={CopyIcon} />
        </Button>
        <Button size="icon-sm" variant="ghost" aria-label="إعادة التسمية">
          <Icon icon={EditIcon} />
        </Button>
        <Button size="icon-sm" variant="ghost" aria-label="حذف">
          <Icon icon={TrashIcon} />
        </Button>
      </div>
    </div>
  );
}
