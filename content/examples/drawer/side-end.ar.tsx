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

export default function DrawerSideEndExample() {
  return (
    <Drawer side="end">
      <DrawerTrigger render={<Button variant="secondary" />}>النهاية</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>السلة</DrawerTitle>
          <DrawerDescription>عنصران، ٨٤٫٠٠ دولارًا.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            يأتي من حافة النهاية: اليمين في الإنجليزية واليسار في العربية. اسحبه نحو تلك الحافة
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
