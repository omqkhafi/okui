import { Float } from "@/components/okui/float";

// Three floats at one place. The layer decides which is on top, whatever the order in the markup.
export default function FloatLayerExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Float anchor="container" position="center" layer="overlay" className="ms-10 mt-8">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          طبقة علوية
        </span>
      </Float>
      <Float anchor="container" position="center" className="ms-5 mt-4">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          طبقة مرفوعة
        </span>
      </Float>
      <Float anchor="container" position="center" layer="base">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          طبقة أساس
        </span>
      </Float>
    </div>
  );
}
