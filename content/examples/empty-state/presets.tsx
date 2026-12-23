import { EmptyState, type EmptyStatePreset } from "@/components/okui/empty-state";

const PRESETS = [
  "no-results",
  "no-data",
  "error",
  "offline",
  "no-access",
  "first-use",
] as const satisfies readonly EmptyStatePreset[];

// Each preset is an icon and two lines of text from the messages table, in the language of the
// page. They are all `live="off"` here only because six live regions at once would be noise.
export default function EmptyStatePresetsExample() {
  return (
    <div className="grid w-xl max-w-full grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
      {PRESETS.map((preset) => (
        <div key={preset} className="flex flex-col gap-2">
          <code className="text-xs text-muted-foreground">preset="{preset}"</code>
          <EmptyState
            preset={preset}
            titleAs="h2"
            size="sm"
            variant="soft"
            live="off"
            className="flex-1"
          />
        </div>
      ))}
    </div>
  );
}
