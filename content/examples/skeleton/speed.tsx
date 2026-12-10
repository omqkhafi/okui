import { Skeleton } from "@/components/okui/skeleton";

// `speed` is seconds per cycle, for a shimmer and for a pulse. The defaults are 1.6 and 2.
export default function SkeletonSpeedExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {[0.8, 1.6, 3].map((speed) => (
        <div key={speed} className="flex items-center gap-3">
          <span className="w-12 text-sm text-muted-foreground tabular-nums" dir="ltr">
            {speed}s
          </span>
          <Skeleton speed={speed} className="h-4 flex-1" />
        </div>
      ))}
    </div>
  );
}
