import { Float } from "@/components/okui/float";

// Nine places: three rows by three columns. start and end follow the page direction.
export default function FloatPositionsExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Float anchor="container" position="top-start">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Top start
        </span>
      </Float>
      <Float anchor="container" position="top-center">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Top center
        </span>
      </Float>
      <Float anchor="container" position="top-end">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Top end
        </span>
      </Float>
      <Float anchor="container" position="center-start">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Center start
        </span>
      </Float>
      <Float anchor="container" position="center">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Center
        </span>
      </Float>
      <Float anchor="container" position="center-end">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Center end
        </span>
      </Float>
      <Float anchor="container" position="bottom-start">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Bottom start
        </span>
      </Float>
      <Float anchor="container" position="bottom-center">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Bottom center
        </span>
      </Float>
      <Float anchor="container" position="bottom-end">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Bottom end
        </span>
      </Float>
    </div>
  );
}
