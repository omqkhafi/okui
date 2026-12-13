import { ScrollArea } from "@/components/okui/scroll-area";

const templates = ["Landing", "Pricing", "Docs", "Blog", "Dashboard", "Changelog", "Contact"];

// `snap` sets the scroll-snap-type of the viewport, and each card sets its own `snap-start`, so the
// row comes to rest with a card at its start: the left in English, the right in Arabic.
export default function ScrollAreaSnapExample() {
  return (
    <ScrollArea
      orientation="horizontal"
      type="auto"
      snap="x mandatory"
      label="Templates"
      className="w-96 max-w-full"
    >
      <ul className="flex w-max gap-3 p-4">
        {templates.map((name) => (
          <li
            key={name}
            className="flex h-24 w-40 shrink-0 snap-start items-end rounded-(--ok-radius-surface) border border-border bg-secondary p-3 text-sm font-medium"
          >
            {name}
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}
