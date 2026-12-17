"use client";

import { Button } from "@/components/okui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/okui/menu";
import { useOutcome } from "@/docs/outcome"; // @outcome

const sizes = [
  ["sm", "صغير"],
  ["default", "افتراضي"],
  ["lg", "كبير"],
] as const;

// الصف درجة من سلّم الصفوف: `sm` بارتفاع 28 بكسل، و`default` 32، و`lg` 36، بنصّه وأيقونته. اضبط
// `size` على القائمة وتتبعه القوائم الفرعية.
export default function MenuSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {sizes.map(([size, label]) => (
        <Menu
          key={size}
          size={size}
          onAction={outcome} // @outcome
        >
          <MenuTrigger render={<Button variant="secondary" />}>{label}</MenuTrigger>
          <MenuContent>
            <MenuItem value="rename">إعادة تسمية</MenuItem>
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
