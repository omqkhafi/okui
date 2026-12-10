import { Float } from "@/components/okui/float";

// Nine places: three rows by three columns. start and end follow the page direction.
export default function FloatPositionsExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Float anchor="container" position="top-start">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          أعلى البداية
        </span>
      </Float>
      <Float anchor="container" position="top-center">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          أعلى المنتصف
        </span>
      </Float>
      <Float anchor="container" position="top-end">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          أعلى النهاية
        </span>
      </Float>
      <Float anchor="container" position="center-start">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          وسط البداية
        </span>
      </Float>
      <Float anchor="container" position="center">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          الوسط
        </span>
      </Float>
      <Float anchor="container" position="center-end">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          وسط النهاية
        </span>
      </Float>
      <Float anchor="container" position="bottom-start">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          أسفل البداية
        </span>
      </Float>
      <Float anchor="container" position="bottom-center">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          أسفل المنتصف
        </span>
      </Float>
      <Float anchor="container" position="bottom-end">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          أسفل النهاية
        </span>
      </Float>
    </div>
  );
}
