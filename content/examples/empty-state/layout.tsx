import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";

// `align="start"` keeps the stack at the inline-start. `orientation="horizontal"` puts the media
// beside the text, and is always at the start.
export default function EmptyStateLayoutExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      <EmptyState
        preset="first-use"
        variant="outline"
        align="start"
        live="off"
        actions={<EmptyStateAction>Create project</EmptyStateAction>}
      />
      <EmptyState
        preset="first-use"
        variant="soft"
        orientation="horizontal"
        live="off"
        actions={<EmptyStateAction>Create project</EmptyStateAction>}
      />
    </div>
  );
}
