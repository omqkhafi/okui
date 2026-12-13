import { Marquee } from "@/components/okui/marquee";

const words = [
  "التخطيط",
  "الخرائط",
  "الدورات",
  "الوثائق",
  "التقارير",
  "البحث",
  "التنبيهات",
  "الفوترة",
];

// For a person who asks their system for less motion the row does not move. `reducedLayout="wrap"`
// lays the items out as a grid; the default, `scroll`, is one row to scroll.
export default function MarqueeReducedMotionExample() {
  return (
    <Marquee label="المزايا" reducedLayout="wrap">
      {words.map((word) => (
        <div
          key={word}
          className="flex h-12 items-center rounded-(--ok-radius-control) border border-border bg-card px-6 text-sm font-medium text-card-foreground"
        >
          {word}
        </div>
      ))}
    </Marquee>
  );
}
