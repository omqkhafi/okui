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

export default function DrawerSideTopExample() {
  return (
    <Drawer side="top">
      <DrawerTrigger render={<Button variant="secondary" />}>الأعلى</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>الإشعارات</DrawerTitle>
          <DrawerDescription>لا يوجد جديد.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            ينزل من الحافة العليا. اسحبه إلى الأعلى أو اضغط خارجه أو اضغط Escape لإغلاقه.
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>تم</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
