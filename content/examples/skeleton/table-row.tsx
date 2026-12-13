import { Skeleton } from "@/components/okui/skeleton";

// Rows of a table while it loads: an avatar, a name and an email, a badge-sized status, and the
// 32 px row action, in the same columns as the real rows.
export default function SkeletonTableRowExample() {
  return (
    <div className="w-full max-w-2xl divide-y divide-border rounded-(--ok-radius-surface) border border-border">
      {[0, 1, 2].map((row) => (
        <div key={row} className="grid grid-cols-[1fr_5rem_2rem] items-center gap-4 p-3">
          <div className="flex items-center gap-3">
            <Skeleton className="size-(--ok-avatar-md) shrink-0 rounded-(--ok-radius-avatar)" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-44" />
            </div>
          </div>
          <Skeleton className="h-5 w-16 rounded-(--ok-radius-badge)" />
          <Skeleton className="size-(--ok-control-md)" />
        </div>
      ))}
    </div>
  );
}
