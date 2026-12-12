import { Float } from "@/components/okui/float";

// The float is anchored to the frame, not to the text, so the text scrolls under it.
export default function FloatContainerExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <div className="h-full overflow-auto p-4">
        <div className="flex flex-col gap-4">
          {Array.from({ length: 20 }, (_, index) => (
            <p key={index} className="text-sm text-muted-foreground">
              Paragraph {index + 1}
            </p>
          ))}
        </div>
      </div>
      <Float anchor="container" position="bottom-start">
        <span className="rounded-(--ok-radius-full) border border-border bg-card px-2.5 py-1 text-xs shadow-sm">
          Stays in the frame
        </span>
      </Float>
    </div>
  );
}
