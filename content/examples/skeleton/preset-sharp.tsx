import { Skeleton } from "@/components/okui/skeleton";

// `data-ok-shape="sharp"` on any ancestor sets the radius of everything below it.
export default function SkeletonPresetSharpExample() {
  return (
    <div data-ok-shape="sharp" className="flex items-center gap-4">
      <Skeleton className="h-(--ok-control-md) w-40" />
      <Skeleton className="size-(--ok-control-md)" />
    </div>
  );
}
