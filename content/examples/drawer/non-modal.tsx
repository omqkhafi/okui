"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  Drawer,
  DrawerClose,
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
];

// `modalAbove` keeps the page usable and undimmed while the sheet rests at or below that snap point,
// like a map with a sheet of results. Above it, `modal` applies again.
export default function DrawerNonModalExample() {
  const [destination, setDestination] = React.useState(places[0]!.name);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul className="m-0 flex list-none flex-col gap-1 p-0" aria-label="Places">
        {places.map((place) => (
          <li key={place.name}>
            <Button
              variant={destination === place.name ? "secondary" : "ghost"}
              className="w-full justify-between"
              aria-pressed={destination === place.name}
              onClick={() => setDestination(place.name)}
            >
              {place.name}
              <span className="text-muted-foreground">{place.detail}</span>
            </Button>
          </li>
        ))}
      </ul>
      <Drawer snapPoints={[0.2, 0.6]} modalAbove={0.2}>
        <DrawerTrigger render={<Button />}>Get directions</DrawerTrigger>
        <DrawerContent handle="button" className="h-[70dvh]">
          {(state) => (
            <>
              <DrawerHeader>
                <DrawerTitle>To {destination}</DrawerTitle>
                <DrawerDescription>
                  {state.interactive
                    ? "12 min walk. Pick another place behind the sheet."
                    : "12 min walk. Drag the sheet down to see the places."}
                </DrawerDescription>
              </DrawerHeader>
              <ol className="m-0 flex flex-col gap-1 ps-10 pe-(--ok-drawer-pad) text-sm">
                <li>Head north on Valencia St.</li>
                <li>Turn left onto 18th St.</li>
                <li>Arrive at {destination}.</li>
              </ol>
              <div className="px-(--ok-drawer-pad)">
                <DrawerClose render={<Button variant="secondary" />}>Done</DrawerClose>
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
