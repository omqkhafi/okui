"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const sizes = ["sm", "default", "lg"] as const;

// A row is a step of the row ladder: `sm` is 28px, `default` 32px and `lg` 36px, with the text and
// the icon of the size. Set `size` on the Menu, and its submenus follow.
export default function MenuSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {sizes.map((size) => (
        <Menu
          key={size}
          size={size}
          onAction={outcome} // @outcome
        >
          <MenuTrigger render={<Button variant="secondary" />}>{size}</MenuTrigger>
          <MenuContent>
            <MenuItem value="rename">Rename</MenuItem>
            <MenuItem value="duplicate">Duplicate</MenuItem>
            <MenuSeparator />
            <MenuItem value="delete" destructive>
              Delete
            </MenuItem>
          </MenuContent>
        </Menu>
      ))}
    </div>
  );
}
