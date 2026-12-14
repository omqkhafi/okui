import { ConfirmButton } from "@/components/okui/confirm-button";

// `tone` colors the answer. A reversible, important action keeps the default tone; an action that
// destroys something is destructive, and its Confirm button carries `data-agent-confirm`.
export default function ConfirmButtonTonesExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ConfirmButton
        variant="secondary"
        label="Publish"
        prompt="Publish to everyone?"
        confirmLabel="Publish"
      />
      <ConfirmButton
        variant="secondary"
        tone="destructive"
        label="Remove member"
        prompt="Remove Sara?"
        confirmLabel="Remove"
      />
    </div>
  );
}
