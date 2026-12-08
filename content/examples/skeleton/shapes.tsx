import { Skeleton } from "@/components/okui/skeleton";

// The default is the control radius, so it stands in for a field or a button. A radius in
// `className` replaces it.
export default function SkeletonShapesExample() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Skeleton className="h-(--ok-control-md) w-32" />
      <Skeleton className="size-10 rounded-full" />
      <Skeleton className="h-(--ok-control-md) w-32 rounded-none" />
      <Skeleton className="h-4 w-32 rounded-sm" />
    </div>
  );
}
