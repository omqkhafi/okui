import { Marquee } from "@/components/okui/marquee";

const words = ["Planning", "Roadmaps", "Cycles", "Docs", "Reports", "Search", "Alerts"];

// The edges melt into the page: `sm`, the default, `lg`, or `false` for a hard edge.
export default function MarqueeFadeExample() {
  return (
    <div className="flex w-full flex-col gap-4">
      {(["sm", true, "lg", false] as const).map((fade) => (
        <Marquee key={String(fade)} label={`Fade ${String(fade)}`} fade={fade} speed={35}>
          {words.map((word) => (
            <div
              key={word}
              className="flex h-10 items-center rounded-(--ok-radius-control) border border-border bg-card px-5 text-sm text-card-foreground"
            >
              {word}
            </div>
          ))}
        </Marquee>
      ))}
    </div>
  );
}
