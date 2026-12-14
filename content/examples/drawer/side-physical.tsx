import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/okui/drawer";

const sides = [
  { side: "left", label: "Left", title: "Left edge" },
  { side: "right", label: "Right", title: "Right edge" },
] as const;

// `left` and `right` name the physical edge and stay there in every language. Use `start` and `end`
// unless the edge is part of the design, such as a panel that sits beside a chart.
export default function DrawerSidePhysicalExample() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {sides.map(({ side, label, title }) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger render={<Button variant="secondary" />}>{label}</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>This one stays on the {side} in every language.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Done</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
