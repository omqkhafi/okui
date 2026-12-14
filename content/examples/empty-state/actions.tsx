import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";

// The first action is the main one and takes the default look. Others are `outline` or `ghost`, and
// a link is a Button with `render`.
export default function EmptyStateActionsExample() {
  return (
    <EmptyState variant="outline" className="w-xl max-w-full">
      <EmptyStateMedia />
      <EmptyStateTitle>No invoices yet</EmptyStateTitle>
      <EmptyStateDescription>
        Invoices you send show up here, with their status and what is still due.
      </EmptyStateDescription>
      <EmptyStateActions>
        <EmptyStateAction>Create invoice</EmptyStateAction>
        <EmptyStateAction variant="secondary">Import from a file</EmptyStateAction>
        <EmptyStateAction variant="ghost" render={<a href="#guide" />}>
          Read the guide
        </EmptyStateAction>
      </EmptyStateActions>
    </EmptyState>
  );
}
