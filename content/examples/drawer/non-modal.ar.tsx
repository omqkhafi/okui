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
  { name: "قهوة الواحة", detail: "قهوة · ٠٫٣ كم" },
  { name: "مخبز الفرن الذهبي", detail: "مخبز · ٠٫٦ كم" },
  { name: "حديقة النخيل", detail: "حديقة · ٠٫٨ كم" },
];

// `modalAbove` keeps the page usable and undimmed while the sheet rests at or below that snap point,
// like a map with a sheet of results. Above it, `modal` applies again.
export default function DrawerNonModalExample() {
  const [destination, setDestination] = React.useState(places[0]!.name);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul className="m-0 flex list-none flex-col gap-1 p-0" aria-label="الأماكن">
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
        <DrawerTrigger render={<Button />}>عرض الاتجاهات</DrawerTrigger>
        <DrawerContent handle="button" className="h-[70dvh]">
          {(state) => (
            <>
              <DrawerHeader>
                <DrawerTitle>إلى {destination}</DrawerTitle>
                <DrawerDescription>
                  {state.interactive
                    ? "١٢ دقيقة مشيًا. اختر مكانًا آخر خلف الدرج."
                    : "١٢ دقيقة مشيًا. اسحب الدرج للأسفل لترى الأماكن."}
                </DrawerDescription>
              </DrawerHeader>
              <ol className="m-0 flex flex-col gap-1 ps-10 pe-(--ok-drawer-pad) text-sm">
                <li>اتجه شمالًا في شارع الملك فهد.</li>
                <li>انعطف يسارًا إلى شارع الثمانية عشر.</li>
                <li>تصل إلى {destination}.</li>
              </ol>
              <div className="px-(--ok-drawer-pad)">
                <DrawerClose render={<Button variant="secondary" />}>تم</DrawerClose>
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
