import {
  EmptyState,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
  type EmptyStateVariant,
} from "@/components/okui/empty-state";

const VARIANTS = [
  "bare",
  "outline",
  "dashed",
  "soft",
] as const satisfies readonly EmptyStateVariant[];

// `bare` is the content alone. `outline` and `dashed` add an edge at 3:1, and `soft` a quiet surface.
export default function EmptyStateVariantsExample() {
  return (
    <div className="grid w-xl max-w-full grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-4">
      {VARIANTS.map((variant) => (
        <EmptyState key={variant} variant={variant} size="sm">
          <EmptyStateMedia />
          <EmptyStateTitle>No saved views</EmptyStateTitle>
          <EmptyStateDescription>
            Create a view to keep your favorite filters close at hand. This one is{" "}
            <code>{variant}</code>.
          </EmptyStateDescription>
        </EmptyState>
      ))}
    </div>
  );
}
