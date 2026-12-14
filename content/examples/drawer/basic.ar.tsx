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

export default function DrawerBasicExample() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>فتح الدرج</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>تعديل الهدف</DrawerTitle>
          <DrawerDescription>حدّد هدف نشاطك اليومي.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            هدفك هو عدد السعرات التي تطمح إلى حرقها كل يوم، ويمكنك تغييره في أي وقت.
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="secondary" />}>إلغاء</DrawerClose>
          <DrawerClose render={<Button />}>حفظ الهدف</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
