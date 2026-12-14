import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

// `showClose` puts a close button in the corner of the sheet. Its name comes from the language of the
// page, and the title leaves room for it. A sheet without one is closed by a swipe, Escape, a press
// outside or a Close part you add.
export default function DrawerCloseButtonExample() {
  return (
    <Drawer side="end">
      <DrawerTrigger render={<Button variant="secondary" />}>فتح التفاصيل</DrawerTrigger>
      <DrawerContent showClose>
        <DrawerHeader>
          <DrawerTitle>الطلب 4821</DrawerTitle>
          <DrawerDescription>أُنشئ في ٣ مارس وشُحن في ٥ مارس.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            عنصران، سُلّما إلى العنوان المحفوظ. يقع زر الإغلاق في الزاوية عند نهاية الدرج.
          </p>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
