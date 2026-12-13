import { Marquee, MarqueeGroup } from "@/components/okui/marquee";

const top = ["Atlas", "Beacon", "Cinder", "Delta", "Ember", "Fjord"];
const bottom = ["Garnet", "Harbor", "Isle", "Juniper", "Kestrel", "Lumen"];

// Rows in a group run in turn the other way and stop together. Give a row its own speed.
export default function MarqueeRowsExample() {
  return (
    <MarqueeGroup gap="0.75rem">
      <Marquee label="Customers, first row" speed={45}>
        {top.map((name) => (
          <div
            key={name}
            className="flex h-12 items-center rounded-(--ok-radius-control) border border-border bg-card px-6 text-sm font-medium text-card-foreground"
          >
            {name}
          </div>
        ))}
      </Marquee>
      <Marquee label="Customers, second row" speed={70}>
        {bottom.map((name) => (
          <div
            key={name}
            className="flex h-12 items-center rounded-(--ok-radius-control) border border-border bg-card px-6 text-sm font-medium text-card-foreground"
          >
            {name}
          </div>
        ))}
      </Marquee>
    </MarqueeGroup>
  );
}
