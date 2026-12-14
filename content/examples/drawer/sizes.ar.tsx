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
  type DrawerSize,
} from "@/components/okui/drawer";

const sizes: DrawerSize[] = ["sm", "default", "lg", "xl", "full"];

// `size` is the width of a sheet from a side, and the largest width of one from the top or the bottom.
export default function DrawerSizesExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {sizes.map((size) => (
        <Drawer key={size} side="end">
          <DrawerTrigger render={<Button variant="secondary" />}>{size}</DrawerTrigger>
          <DrawerContent size={size}>
            <DrawerHeader>
              <DrawerTitle>الحجم: {size}</DrawerTitle>
              <DrawerDescription>درج من حافة النهاية.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <p className="m-0 text-sm text-muted-foreground">
                على الشاشة الضيقة لا يغطي الصفحة كلها، فيبقى دائمًا شريط يُضغط عليه.
              </p>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button />}>تم</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
