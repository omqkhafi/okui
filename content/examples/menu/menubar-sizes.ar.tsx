"use client";

import { Menu, MenuContent, MenuItem, MenuTrigger, Menubar } from "@/components/okui/menu";

const sizes = ["sm", "default", "lg"] as const;

// مشغّلات الشريط على سلّم عناصر التحكم: كلٌّ منها بارتفاع زرّ من الحجم نفسه `size` (من `xs` إلى
// `2xl`). و`surface="bare"` يرفع التعبئة عن الشريط ويُبقي المشغّلات.
export default function MenubarSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {sizes.map((size) => (
        <Menubar key={size} size={size} aria-label={size}>
          <Menu>
            <MenuTrigger>ملف</MenuTrigger>
            <MenuContent>
              <MenuItem value="new">جديد</MenuItem>
              <MenuItem value="open">فتح…</MenuItem>
            </MenuContent>
          </Menu>
          <Menu>
            <MenuTrigger>تحرير</MenuTrigger>
            <MenuContent>
              <MenuItem value="undo">تراجع</MenuItem>
              <MenuItem value="redo">إعادة</MenuItem>
            </MenuContent>
          </Menu>
        </Menubar>
      ))}
      <Menubar surface="bare" aria-label="bare">
        <Menu>
          <MenuTrigger>عرض</MenuTrigger>
          <MenuContent>
            <MenuItem value="zoom">تكبير</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger>مساعدة</MenuTrigger>
          <MenuContent>
            <MenuItem value="docs">التوثيق</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>
    </div>
  );
}
