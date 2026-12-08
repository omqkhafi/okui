import { Skeleton } from "@/components/okui/skeleton";

// A profile header: a 56 px avatar (--ok-avatar-xl), two lines of text and a button.
export default function SkeletonProfileExample() {
  return (
    <div className="flex w-full max-w-md items-center gap-4">
      <Skeleton className="size-(--ok-avatar-xl) shrink-0 rounded-(--ok-radius-avatar)" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-28" />
      </div>
      <Skeleton className="h-(--ok-control-md) w-20" />
    </div>
  );
}
