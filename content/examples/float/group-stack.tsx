import { FloatGroup } from "@/components/okui/float";

// A stack of notices: the first sits at the corner, and the others grow away from the edge.
export default function FloatGroupStackExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <FloatGroup anchor="container" aria-label="Notifications">
        <p className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Upload finished
        </p>
        <p className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          2 new comments
        </p>
        <p className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Backup complete
        </p>
      </FloatGroup>
    </div>
  );
}
