import { Skeleton } from "@/components/okui/skeleton";

// `data-ok-shape="rounded"` on any ancestor sets the radius of everything below it.
export default function SkeletonPresetRoundedExample() {
  return (
    <div data-ok-shape="rounded" className="flex items-center gap-4">
      <Skeleton size="md" className="w-40" />
      <Skeleton className="size-(--ok-control-md)" />
    </div>
  );
}
