import { Float } from "@/components/okui/float";

// A number is pixels, a string is a CSS length, and { x, y } sets each axis.
export default function FloatOffsetExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <Float anchor="container" position="top-start">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          الافتراضي: 1rem
        </span>
      </Float>
      <Float anchor="container" position="top-end" offset={32}>
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          offset={32}
        </span>
      </Float>
      <Float anchor="container" position="bottom-start" offset="3rem">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          offset="3rem"
        </span>
      </Float>
      <Float anchor="container" position="bottom-end" offset={{ x: 8, y: 48 }}>
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          x: 8, y: 48
        </span>
      </Float>
    </div>
  );
}
