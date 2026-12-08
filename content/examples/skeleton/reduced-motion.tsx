import { Skeleton } from "@/components/okui/skeleton";

// With "Reduce motion" on in your system, the shimmer becomes this pulse: opacity only, never a
// frozen block. A pulse stays the same, and `none` stays still.
export default function SkeletonReducedMotionExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="w-24 text-sm text-muted-foreground">shimmer</span>
        <Skeleton animation="shimmer" className="h-4 flex-1" />
      </div>
      <div className="flex items-center gap-3">
        <span className="w-24 text-sm text-muted-foreground">pulse</span>
        <Skeleton animation="pulse" className="h-4 flex-1" />
      </div>
      <div className="flex items-center gap-3">
        <span className="w-24 text-sm text-muted-foreground">none</span>
        <Skeleton animation="none" className="h-4 flex-1" />
      </div>
    </div>
  );
}
