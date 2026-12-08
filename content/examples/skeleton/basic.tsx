import { Skeleton } from "@/components/okui/skeleton";

// A Skeleton is a div. Its size and shape come from `className`; the default radius is a control's.
export default function SkeletonBasicExample() {
  return (
    <div className="flex w-full max-w-sm items-center gap-3">
      <Skeleton className="size-(--ok-avatar-lg) shrink-0 rounded-(--ok-radius-avatar)" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}
