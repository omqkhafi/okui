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

export default function DrawerSideStartExample() {
  return (
    <Drawer side="start">
      <DrawerTrigger render={<Button variant="secondary" />}>البداية</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>القائمة</DrawerTitle>
          <DrawerDescription>انتقل إلى قسم.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            يأتي من حافة البداية: اليسار في الإنجليزية واليمين في العربية. اسحبه نحو تلك الحافة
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
