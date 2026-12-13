import { ConfirmMorph } from "@/components/okui/confirm-morph";
import { Icon } from "@/components/okui/icon";
import { ShieldCheckIcon } from "@/lib/okui/icons/shield-check";
import { TrashIcon } from "@/lib/okui/icons/trash";

// `icon` is in the first button, `confirmIcon` in Confirm.
export default function ConfirmMorphIconsExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmMorph
        variant="destructive"
        label="Delete"
        icon={<Icon icon={TrashIcon} />}
        confirmIcon={<Icon icon={TrashIcon} />}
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
