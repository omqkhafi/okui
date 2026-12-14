import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

export default function DrawerSideBottomExample() {
  return (
    <Drawer side="bottom">
      <DrawerTrigger render={<Button variant="secondary" />}>الأسفل</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>مشاركة هذه الصفحة</DrawerTitle>
          <DrawerDescription>أرسلها إلى فريقك.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            يصعد من الحافة السفلى، وهي الافتراضية. اسحبه إلى الأسفل أو اضغط خارجه أو اضغط Escape
            لإغلاقه.
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>تم</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
