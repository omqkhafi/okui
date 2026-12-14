import { ConfirmButton } from "@/components/okui/confirm-button";

// `tone` colors the answer. A reversible, important action keeps the default tone; an action that
// destroys something is destructive, and its Confirm button carries `data-agent-confirm`.
export default function ConfirmButtonTonesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmButton variant="secondary" label="نشر" prompt="النشر للجميع؟" confirmLabel="نشر" />
      <ConfirmButton
        variant="secondary"
        tone="destructive"
        label="إزالة عضو"
        prompt="إزالة سارة؟"
        confirmLabel="إزالة"
      />
    </div>
  );
}
