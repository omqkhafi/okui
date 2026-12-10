import { Button } from "@/components/okui/button";
import { Float } from "@/components/okui/float";

// Two floats in one frame: a status at the top end, a toolbar at the bottom center.
export default function FloatOverviewExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="flex flex-col gap-3 p-4">
        <div className="h-3 w-1/3 rounded-full bg-muted" />
        <div className="h-2 w-full rounded-full bg-muted" />
        <div className="h-2 w-5/6 rounded-full bg-muted" />
        <div className="h-2 w-2/3 rounded-full bg-muted" />
      </div>
      <Float anchor="container" position="top-end" role="status">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          تم حفظ المسودة
        </span>
      </Float>
      <Float anchor="container" position="bottom-center" role="toolbar" aria-label="إجراءات الصفحة">
        <div className="flex items-center gap-1.5 rounded-(--ok-radius-surface) border border-border bg-card p-1.5 shadow-lg">
          <Button size="sm" variant="ghost">
            تراجع
          </Button>
          <Button size="sm" variant="ghost">
            إعادة
          </Button>
          <Button size="sm">نشر</Button>
        </div>
      </Float>
    </div>
  );
}
