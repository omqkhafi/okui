import { FloatGroup } from "@/components/okui/float";
import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { EditIcon } from "@/lib/okui/icons/edit";
import { ShareIcon } from "@/lib/okui/icons/share";

export default function ButtonFloatGroupExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <FloatGroup anchor="container" aria-label="إجراءات الملاحظة">
        <FloatButton aria-label="إضافة">
          <Icon icon={AddIcon} />
        </FloatButton>
        <FloatButton size="icon-lg" variant="secondary" aria-label="تعديل">
          <Icon icon={EditIcon} />
        </FloatButton>
        <FloatButton size="icon-lg" variant="secondary" aria-label="مشاركة">
          <Icon icon={ShareIcon} />
        </FloatButton>
      </FloatGroup>
    </div>
  );
}
