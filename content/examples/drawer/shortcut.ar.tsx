import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerShortcut,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

// A trigger's `shortcut` presses it from the keyboard: `mod+j` is Command+J on Apple platforms and
// Control+J elsewhere. `DrawerShortcut` shows the keys, and the trigger advertises them through
// `aria-keyshortcuts`.
export default function DrawerShortcutExample() {
  return (
    <Drawer>
      <DrawerTrigger shortcut="mod+j" render={<Button variant="secondary" />}>
        إجراءات سريعة
        <DrawerShortcut />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>إجراءات سريعة</DrawerTitle>
          <DrawerDescription>يُفتح من لوحة المفاتيح أو بالضغط.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">اضغط المفاتيح نفسها مرة أخرى لإغلاقه.</p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>تم</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
