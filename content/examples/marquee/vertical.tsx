import { Marquee } from "@/components/okui/marquee";

const events = [
  ["Deploy finished", "2 min"],
  ["New comment on Roadmap", "9 min"],
  ["Invoice paid", "21 min"],
  ["Lina joined the team", "1 h"],
  ["Backup completed", "3 h"],
  ["Plan upgraded", "5 h"],
];

// `orientation="vertical"` runs down the column. The row needs a height, from a class.
export default function MarqueeVerticalExample() {
  return (
    <Marquee
      orientation="vertical"
      label="Recent activity"
      gap="0.5rem"
      className="h-64 w-full max-w-sm"
    >
      {events.map(([text, when]) => (
        <div
          key={text}
          className="flex items-center justify-between gap-4 rounded-(--ok-radius-control) border border-border bg-card px-4 py-3 text-sm text-card-foreground"
        >
          <span>{text}</span>
          <span className="text-muted-foreground">{when}</span>
        </div>
      ))}
    </Marquee>
  );
}
