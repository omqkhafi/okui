import { Marquee } from "@/components/okui/marquee";

const words = ["التخطيط", "الخرائط", "الدورات", "الوثائق", "التقارير", "البحث"];

// `speed` is pixels per second, so every row keeps its pace whatever its content. `duration` is
// the seconds one pass takes, so a longer content then moves faster.
export default function MarqueeSpeedExample() {
  return (
    <div className="flex w-full flex-col gap-4">
      {[{ speed: 25 }, { speed: 100 }, { duration: 8 }].map((timing) => (
        <Marquee
          key={JSON.stringify(timing)}
          label={`سرعة ${JSON.stringify(timing)}`}
          fade={false}
          {...timing}
        >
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
