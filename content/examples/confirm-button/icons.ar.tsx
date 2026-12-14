import { ConfirmButton } from "@/components/okui/confirm-button";
import { Icon } from "@/components/okui/icon";
import { ShieldCheckIcon } from "@/lib/okui/icons/shield-check";
import { TrashIcon } from "@/lib/okui/icons/trash";

// `icon` is in the first button, `confirmIcon` in Confirm.
export default function ConfirmButtonIconsExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmButton
        variant="destructive"
        label="حذف"
        icon={<Icon icon={TrashIcon} />}
        confirmIcon={<Icon icon={TrashIcon} />}
        prompt="حذف هذا التقرير؟"
        confirmLabel="حذف"
      />
      <ConfirmButton
        variant="secondary"
        label="اعتماد"
        icon={<Icon icon={ShieldCheckIcon} />}
        confirmIcon={<Icon icon={ShieldCheckIcon} />}
        prompt="اعتماد هذا الطلب؟"
        confirmLabel="اعتماد"
      />
    </div>
  );
}
