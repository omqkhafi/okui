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
              <DrawerTitle>Size: {size}</DrawerTitle>
              <DrawerDescription>A sheet from the end edge.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <p className="m-0 text-sm text-muted-foreground">
                On a narrow screen it never covers the whole page, so there is always a strip to
                press on.
              </p>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Done</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
