import { ConfirmButton } from "@/components/okui/confirm-button";

// `tone` colors the answer. A reversible, important action keeps the default tone; an action that
// destroys something is destructive, and its Confirm button carries `data-agent-confirm`.
export default function ConfirmButtonTonesExample() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <div className="flex flex-col items-start gap-2">
        <ConfirmButton
          variant="secondary"
          label="Publish"
          prompt="Publish to everyone?"
          confirmLabel="Publish"
        />
        <code dir="ltr" className="text-xs text-muted-foreground">
          tone="default"
        </code>
      </div>
      <div className="flex flex-col items-start gap-2">
        <ConfirmButton
          variant="secondary"
          tone="destructive"
          label="Remove member"
          prompt="Remove Sara?"
          confirmLabel="Remove"
        />
        <code dir="ltr" className="text-xs text-muted-foreground">
          tone="destructive"
        </code>
      </div>
    </div>
  );
}
