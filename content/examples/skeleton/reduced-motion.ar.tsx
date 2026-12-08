import { Skeleton } from "@/components/okui/skeleton";

// عند تفعيل «تقليل الحركة» في نظامك يصير اللمعان هذا النبض: شفافية فقط، ولا يتجمد العنصر أبدًا.
// ويبقى النبض كما هو، ويبقى «none» ساكنًا.
export default function SkeletonReducedMotionExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="w-24 text-sm text-muted-foreground">لمعان</span>
        <Skeleton animation="shimmer" className="h-4 flex-1" />
      </div>
      <div className="flex items-center gap-3">
        <span className="w-24 text-sm text-muted-foreground">نبض</span>
        <Skeleton animation="pulse" className="h-4 flex-1" />
      </div>
      <div className="flex items-center gap-3">
        <span className="w-24 text-sm text-muted-foreground">ساكن</span>
        <Skeleton animation="none" className="h-4 flex-1" />
      </div>
    </div>
  );
}
