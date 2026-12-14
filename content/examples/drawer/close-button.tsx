import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

// `showClose` puts a close button in the corner of the sheet. Its name comes from the language of the
// page, and the title leaves room for it. A sheet without one is closed by a swipe, Escape, a press
// outside or a Close part you add.
export default function DrawerCloseButtonExample() {
  return (
    <Drawer side="end">
      <DrawerTrigger render={<Button variant="secondary" />}>Open details</DrawerTrigger>
      <DrawerContent showClose>
        <DrawerHeader>
          <DrawerTitle>Order 4821</DrawerTitle>
          <DrawerDescription>Placed on 3 March, shipped on 5 March.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <p className="m-0 text-sm text-muted-foreground">
            Two items, delivered to the address on file. The close button sits in the corner at the
            end of the sheet.
          </p>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
