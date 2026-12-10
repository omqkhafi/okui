import { Delete02Icon, ShieldCheckIcon } from "@hugeicons/core-free-icons";

import { ConfirmMorph } from "@/components/okui/confirm-morph";
import { Icon } from "@/components/okui/icon";

// `icon` is in the first button, `confirmIcon` in Confirm.
export default function ConfirmMorphIconsExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmMorph
        variant="destructive"
        label="Delete"
        icon={<Icon icon={Delete02Icon} />}
        confirmIcon={<Icon icon={Delete02Icon} />}
        prompt="Delete this report?"
        confirmLabel="Delete"
      />
      <ConfirmMorph
        variant="secondary"
        label="Approve"
        icon={<Icon icon={ShieldCheckIcon} />}
        confirmIcon={<Icon icon={ShieldCheckIcon} />}
        prompt="Approve this request?"
        confirmLabel="Approve"
      />
    </div>
  );
}
