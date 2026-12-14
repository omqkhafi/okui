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
        label="Delete"
        icon={<Icon icon={TrashIcon} />}
        confirmIcon={<Icon icon={TrashIcon} />}
        prompt="Delete this report?"
        confirmLabel="Delete"
      />
      <ConfirmButton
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
