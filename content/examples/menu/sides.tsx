"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const sides = [
  { side: "top", label: "Top" },
  { side: "bottom", label: "Bottom" },
  { side: "inline-start", label: "Start" },
  { side: "inline-end", label: "End" },
] as const;

// `side` is `bottom` by default and flips to the other side when there is no room. `inline-start`
// and `inline-end` follow the page direction, so one value is right in English and in Arabic.
export default function MenuSidesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {sides.map(({ side, label }) => (
        <Menu
          key={side}
          onAction={outcome} // @outcome
        >
          <MenuTrigger render={<Button variant="secondary" />}>{label}</MenuTrigger>
          <MenuContent side={side}>
            <MenuItem value="one">First</MenuItem>
            <MenuItem value="two">Second</MenuItem>
            <MenuItem value="three">Third</MenuItem>
          </MenuContent>
        </Menu>
      ))}
    </div>
  );
}
