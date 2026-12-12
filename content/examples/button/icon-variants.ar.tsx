import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { DownloadIcon } from "@/lib/okui/icons/download";
import { EditIcon } from "@/lib/okui/icons/edit";
import { SearchIcon } from "@/lib/okui/icons/search";
import { ShareIcon } from "@/lib/okui/icons/share";
import { TrashIcon } from "@/lib/okui/icons/trash";

export default function ButtonIconVariantsExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button size="icon" aria-label="تنزيل">
        <Icon icon={DownloadIcon} />
      </Button>
      <Button size="icon" variant="outline" aria-label="بحث">
        <Icon icon={SearchIcon} />
      </Button>
      <Button size="icon" variant="secondary" aria-label="مشاركة">
        <Icon icon={ShareIcon} />
      </Button>
      <Button size="icon" variant="ghost" aria-label="تعديل">
        <Icon icon={EditIcon} />
      </Button>
      <Button size="icon" variant="destructive" aria-label="حذف">
        <Icon icon={TrashIcon} />
      </Button>
    </div>
  );
}
