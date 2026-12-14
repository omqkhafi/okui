import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { TrashIcon } from "@/lib/okui/icons/trash";

export default function ButtonUseDestructiveExample() {
  return (
    <div className="flex w-full max-w-sm flex-wrap items-center justify-between gap-3">
      <div className="space-y-1">
        <p className="text-sm font-medium">حذف المشروع</p>
        <p className="text-sm text-muted-foreground">تُحذف ملفاته معه.</p>
      </div>
      <Button variant="destructive">
        <Icon icon={TrashIcon} data-icon="inline-start" />
        حذف
      </Button>
    </div>
  );
}
