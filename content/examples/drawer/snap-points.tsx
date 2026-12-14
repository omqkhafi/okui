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

const places = [
  { name: "Blue Bottle Coffee", detail: "Coffee · 0.2 mi" },
  { name: "Tartine Bakery", detail: "Bakery · 0.4 mi" },
  { name: "Dolores Park", detail: "Park · 0.5 mi" },
  { name: "Mission Dolores", detail: "Landmark · 0.6 mi" },
  { name: "Ritual Coffee Roasters", detail: "Coffee · 0.7 mi" },
  { name: "Bi-Rite Creamery", detail: "Ice cream · 0.7 mi" },
  { name: "Alamo Square", detail: "Park · 1.1 mi" },
  { name: "The Castro Theatre", detail: "Cinema · 1.2 mi" },
  { name: "Ferry Building", detail: "Market · 2.3 mi" },
  { name: "Coit Tower", detail: "Landmark · 2.9 mi" },
];

// `snapPoints` are where the sheet can rest: a fraction of the screen, pixels, rem, a percentage or
// "content". It opens at the first, or at `defaultSnapPoint`, and the handle steps through them.
// The sheet's own height is the limit, so it is as tall as the largest point needs.
export default function DrawerSnapPointsExample() {
  return (
    <Drawer snapPoints={[0.25, 0.5, 1]} defaultSnapPoint={0.5} expandOnScroll>
      <DrawerTrigger render={<Button variant="secondary" />}>Find a place</DrawerTrigger>
      <DrawerContent handle="button" className="h-[calc(100dvh-3rem)]">
        <DrawerHeader>
          <DrawerTitle>Places nearby</DrawerTitle>
          <DrawerDescription>Drag the sheet, or press the handle, to see more.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {places.map((place) => (
              <li key={place.name} className="flex flex-col gap-0.5 py-2.5 text-sm">
                <span className="font-medium">{place.name}</span>
                <span className="text-muted-foreground">{place.detail}</span>
              </li>
            ))}
          </ul>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
