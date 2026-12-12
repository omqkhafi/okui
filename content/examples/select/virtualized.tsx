"use client";

import { useRef, useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectList,
  SelectTrigger,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const manyItems = Array.from({ length: 10_000 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Item ${index + 1}`,
}));

const row = 32;
const height = 288;

// Only the rows near the view are rendered. Each keeps its place in the whole list with `index`, so
// the keys and the screen reader's count are right, and `onHighlight` scrolls to the row the
// keyboard reaches.
export default function SelectVirtualizedExample() {
  const outcome = useOutcome(); // @outcome
  const scroller = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  return (
    <Field>
      <FieldLabel>Item</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        items={manyItems}
        placeholder="Select an item"
        onHighlight={(_, { index }) => {
          const element = scroller.current;
          if (!element || index < 0) return;
          const top = index * row;
          if (top < element.scrollTop) element.scrollTop = top;
          else if (top + row > element.scrollTop + element.clientHeight)
            element.scrollTop = top + row - element.clientHeight;
        }}
      >
        <SelectTrigger />
        <SelectContent>
          <div
            ref={scroller}
            style={{ height }}
            className="overflow-y-auto"
            onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
          >
            <SelectList>
              {(state) => {
                const items = state.items as { value: string; label: string }[];
                const start = Math.max(0, Math.floor(scrollTop / row) - 4);
                const end = Math.min(items.length, Math.ceil((scrollTop + height) / row) + 4);
                return (
                  <div className="relative" style={{ height: items.length * row }}>
                    {items.slice(start, end).map((item, offset) => (
                      <SelectItem
                        key={item.value}
                        value={item.value}
                        label={item.label}
                        index={start + offset}
                        className="absolute inset-x-0"
                        style={{ top: (start + offset) * row, height: row }}
                      >
                        {item.label}
                      </SelectItem>
                    ))}
                  </div>
                );
              }}
            </SelectList>
          </div>
        </SelectContent>
      </Select>
    </Field>
  );
}
