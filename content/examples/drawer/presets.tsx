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

const shapes = ["sharp", "rounded", "pill"] as const;

// The sheet's corners are `--ok-radius-surface-lg`, so `data-ok-shape` on the page or on a container
// changes them with the cards. The drawer renders in place, so a container that carries the shape
// reaches it.
export default function DrawerPresetsExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {shapes.map((shape) => (
        <div key={shape} data-ok-shape={shape}>
          <Drawer>
            <DrawerTrigger render={<Button variant="outline" />}>{shape}</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Shape: {shape}</DrawerTitle>
                <DrawerDescription>Look at the top corners of the sheet.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <p className="m-0 text-sm text-muted-foreground">
                  The corners follow the theme's surface radius.
                </p>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose render={<Button />}>Done</DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      ))}
    </div>
  );
}
