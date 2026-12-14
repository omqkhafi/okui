"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const variants = ["outline", "soft", "bare"] as const;

// The popup looks like a field does: `outline` has the edge, `soft` a fill and no edge, `bare` no
// box and no shadow. Set `variant` on the Menu, or on one `MenuContent`.
export default function MenuVariantsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {variants.map((variant) => (
        <Menu
          key={variant}
          variant={variant}
          onAction={outcome} // @outcome
        >
          <MenuTrigger render={<Button variant="secondary" />}>{variant}</MenuTrigger>
          <MenuContent>
            <MenuItem value="rename">إعادة التسمية</MenuItem>
            <MenuItem value="duplicate">تكرار</MenuItem>
            <MenuSeparator />
            <MenuItem value="delete" destructive>
              حذف
            </MenuItem>
          </MenuContent>
        </Menu>
      ))}
    </div>
  );
}
