import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
} from "@/components/okui/empty-state";

// A preset fills a part that has no children. Give a part children and it is yours, and the
// others keep the preset's: here the icon and the description are the preset's, and the title is not.
export default function EmptyStatePartsExample() {
  return (
    <EmptyState preset="no-data" variant="outline" live="off" className="w-xl max-w-full">
      <EmptyStateMedia />
      <EmptyStateTitle as="h2">No tasks in this project</EmptyStateTitle>
      <EmptyStateDescription />
    </EmptyState>
  );
}
