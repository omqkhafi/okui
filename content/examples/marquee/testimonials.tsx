import { Marquee } from "@/components/okui/marquee";

const quotes = [
  { name: "Lina Hart", role: "Design lead", text: "We shipped the redesign in half the time." },
  { name: "Omar Reyes", role: "Engineer", text: "The docs answer the question before I ask it." },
  { name: "Mei Tanaka", role: "Founder", text: "Our whole team moved over in an afternoon." },
  {
    name: "Sara Dahl",
    role: "Product manager",
    text: "Support replied faster than the page loaded.",
  },
  { name: "Idris Cole", role: "CTO", text: "It is the one tool nobody asks us to replace." },
];

// Cards are content too: any node can be an item, and it keeps its own focus and clicks.
export default function MarqueeTestimonialsExample() {
  return (
    <Marquee label="What customers say" gap="1.5rem" speed={40}>
      {quotes.map((quote) => (
        <figure
          key={quote.name}
          className="flex w-72 flex-col gap-3 rounded-(--ok-radius-surface) border border-border bg-card p-4 text-card-foreground"
        >
          <blockquote className="text-sm text-pretty">{quote.text}</blockquote>
          <figcaption className="text-sm">
            <span className="font-medium">{quote.name}</span>
            <span className="text-muted-foreground"> · {quote.role}</span>
          </figcaption>
        </figure>
      ))}
    </Marquee>
  );
}
