import { Button } from "@/components/okui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/okui/popover";

const tags = [
  "Design",
  "Engineering",
  "Finance",
  "Legal",
  "Marketing",
  "Operations",
  "People",
  "Product",
  "Sales",
  "Support",
];

// The panel holds at most the room the window leaves it (`--available-height`) and scrolls itself.
// With `arrow` it cannot clip, so put the scrolling on an element inside, as the second one does.
export default function PopoverScrollExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Teams</PopoverTrigger>
        <PopoverContent className="max-h-[min(14rem,var(--available-height))]">
          <PopoverTitle>Teams</PopoverTitle>
          <ul className="flex flex-col gap-1 text-sm">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>With an arrow</PopoverTrigger>
        <PopoverContent arrow>
          <PopoverTitle>Teams</PopoverTitle>
          <ul className="flex max-h-40 flex-col gap-1 overflow-auto text-sm">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  );
}
