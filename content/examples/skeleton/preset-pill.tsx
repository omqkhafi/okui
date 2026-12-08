import { Skeleton } from "@/components/okui/skeleton";

// `data-ok-shape="pill"` on any ancestor sets the radius of everything below it.
export default function SkeletonPresetPillExample() {
  return (
    <div data-ok-shape="pill" className="flex items-center gap-4">
      <Skeleton className="h-(--ok-control-md) w-40" />
      <Skeleton className="size-(--ok-control-md)" />
    </div>
  );
}
