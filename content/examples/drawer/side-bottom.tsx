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
      <DrawerTrigger render={<Button variant="secondary" />}>Bottom</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Share this page</DrawerTitle>
          <DrawerDescription>Send it to your team.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            It rises from the bottom edge, the default. Drag it down, press outside or press Escape
            to close it.
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
