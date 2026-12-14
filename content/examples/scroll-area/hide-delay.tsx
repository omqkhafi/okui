import { ScrollArea } from "@/components/okui/scroll-area";

const delays = [
  { value: 0, label: "No delay" },
  { value: 2000, label: "2000 ms delay" },
];

const tags = Array.from({ length: 20 }, (_, index) => `v1.2.0-beta.${50 - index}`);

// With `type="scroll"` and `type="hover"`, `scrollHideDelay` keeps the scrollbar for a while after
// scrolling stops or the pointer leaves, in milliseconds. It is 600 by default.
export default function ScrollAreaHideDelayExample() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-4">
      {delays.map((delay) => (
        <div key={delay.value} className="flex flex-col gap-2">
          <span className="text-xs text-muted-foreground">{delay.label}</span>
          <ScrollArea
            scrollbar
            type="scroll"
            scrollHideDelay={delay.value}
            label={delay.label}
            surface
            className="h-44"
          >
            <ul className="p-3">
              {tags.map((tag) => (
                <li key={tag} className="py-1 text-sm">
                  {tag}
                </li>
              ))}
            </ul>
          </ScrollArea>
        </div>
      ))}
    </div>
  );
}
