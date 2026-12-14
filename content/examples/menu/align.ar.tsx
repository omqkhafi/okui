"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const aligns = [
  { align: "start", label: "البداية" },
  { align: "center", label: "الوسط" },
  { align: "end", label: "النهاية" },
] as const;

// `align` lines the menu up with the start, center or end of the trigger. `start` and `end` follow
// the reading direction, and `alignOffset` shifts the menu along the trigger in pixels.
export default function MenuAlignExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {aligns.map(({ align, label }) => (
        <Menu
          key={align}
          onAction={outcome} // @outcome
        >
          <MenuTrigger render={<Button variant="secondary" className="w-36" />}>
            {label}
          </MenuTrigger>
          <MenuContent align={align} className="min-w-56">
            <MenuItem value="one">الأول</MenuItem>
            <MenuItem value="two">الثاني</MenuItem>
          </MenuContent>
        </Menu>
      ))}
    </div>
  );
}
