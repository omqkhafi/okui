import { Delete02Icon, ShieldCheckIcon } from "@hugeicons/core-free-icons";

import { ConfirmMorph } from "@/components/okui/confirm-morph";
import { Icon } from "@/components/okui/icon";

// `icon` is in the first button, `confirmIcon` in Confirm.
export default function ConfirmMorphIconsExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmMorph
        variant="destructive"
        label="حذف"
        icon={<Icon icon={Delete02Icon} />}
        confirmIcon={<Icon icon={Delete02Icon} />}
        prompt="حذف هذا التقرير؟"
        confirmLabel="حذف"
      />
      <ConfirmMorph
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
