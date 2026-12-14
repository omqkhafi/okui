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
      <DrawerTrigger render={<Button variant="secondary" />}>End</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Cart</DrawerTitle>
          <DrawerDescription>2 items, $84.00.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            It comes from the end edge: the right in English and the left in Arabic. Drag it toward
            that edge to close it.
          </p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
