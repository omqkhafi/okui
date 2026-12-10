import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";

// A destructive action is a Button with `variant="destructive"`, so it carries `data-agent-confirm`
// and an agent asks a person before it runs it.
export default function EmptyStateDestructiveActionExample() {
  return (
    <EmptyState preset="error" variant="outline" size="sm" live="off" className="w-xl max-w-full">
      <EmptyStateMedia />
      <EmptyStateTitle>Your changes did not sync</EmptyStateTitle>
      <EmptyStateDescription>
        Try again, or discard what is on this device and start from the saved version.
      </EmptyStateDescription>
      <EmptyStateActions>
        <EmptyStateAction>Try again</EmptyStateAction>
        <EmptyStateAction variant="destructive">Discard changes</EmptyStateAction>
      </EmptyStateActions>
    </EmptyState>
  );
}
