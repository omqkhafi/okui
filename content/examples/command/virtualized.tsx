"use client";

import { Command, CommandInput, CommandItem, CommandList } from "@/components/okui/command";
import { useOutcome } from "@/docs/outcome"; // @outcome
import * as React from "react";

const commands = Array.from({ length: 10_000 }, (_, index) => ({
  value: `command-${index + 1}`,
  label: `Command ${index + 1}`,
}));

const ROW = 36;
const HEIGHT = 288;

// Pass the whole collection as `items` and render only the rows near the viewport, each with its
// `index` in the current results. Filtering, the arrow keys and `aria-activedescendant` still cover
// every command, rendered or not, and `onValueChange` says where the highlight went so the list can
// scroll to it.
export default function CommandVirtualizedExample() {
  const outcome = useOutcome(); // @outcome
  const scroller = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = React.useState(0);
  return (
    <Command
      className="max-w-md"
      items={commands}
      onAction={outcome} // @outcome
      onValueChange={(_value, { index }) => {
        const element = scroller.current;
        if (!element || index < 0) return;
        const top = index * ROW;
        if (top < element.scrollTop) element.scrollTop = top;
        else if (top + ROW > element.scrollTop + element.clientHeight) {
          element.scrollTop = top + ROW - element.clientHeight;
        }
      }}
    >
      <CommandInput placeholder="Search 10,000 commands…" />
      <div
        ref={scroller}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        className="ok-focus-ring overflow-y-auto overscroll-contain"
        // The part that scrolls can be reached by keyboard.
        tabIndex={0}
        role="group"
        aria-label="Command results"
        style={{ height: HEIGHT }}
      >
        <CommandList className="max-h-none overflow-visible">
          {(state) => {
            const start = Math.max(0, Math.floor(scrollTop / ROW) - 4);
            const end = Math.min(state.items.length, Math.ceil((scrollTop + HEIGHT) / ROW) + 4);
            return (
              <div className="relative" style={{ height: state.items.length * ROW }}>
                {(state.items as typeof commands).slice(start, end).map((item, offset) => (
                  <CommandItem
                    key={item.value}
                    value={item.value}
                    label={item.label}
                    index={start + offset}
                    className="absolute inset-x-0 h-9"
                    style={{ top: (start + offset) * ROW }}
                  >
                    {item.label}
                  </CommandItem>
                ))}
              </div>
            );
          }}
        </CommandList>
      </div>
    </Command>
  );
}
