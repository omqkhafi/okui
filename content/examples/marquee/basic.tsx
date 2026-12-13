import { Marquee } from "@/components/okui/marquee";

const logos = ["Atlas", "Beacon", "Cinder", "Delta", "Ember", "Fjord", "Garnet", "Harbor"];

// Logos in a row that never ends. It slows to a stop under the mouse.
export default function MarqueeBasicExample() {
  return (
    <Marquee label="Our customers">
      {logos.map((name) => (
        <div
          key={name}
          className="flex h-12 items-center rounded-(--ok-radius-control) border border-border bg-card px-6 text-sm font-medium text-card-foreground"
        >
          {name}
        </div>
      ))}
    </Marquee>
  );
}
