import { EmptyState, EmptyStateAction, type EmptyStateSize } from "@/components/okui/empty-state";

const SIZES = ["sm", "md", "lg"] as const satisfies readonly EmptyStateSize[];

// The padding, the media box and its icon, the text and the buttons all follow the size.
export default function EmptyStateSizesExample() {
  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      {SIZES.map((size) => (
        <EmptyState
          key={size}
          preset="no-data"
          size={size}
          variant="outline"
          live="off"
          actions={
            <>
              <EmptyStateAction>Create item</EmptyStateAction>
              <EmptyStateAction variant="secondary">Import</EmptyStateAction>
            </>
          }
        />
      ))}
    </div>
  );
}
