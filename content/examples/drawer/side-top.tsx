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
      <DrawerTrigger render={<Button variant="secondary" />}>Top</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Notifications</DrawerTitle>
          <DrawerDescription>You are all caught up.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            It comes down from the top edge. Drag it back up, press outside or press Escape to close
            it.
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
