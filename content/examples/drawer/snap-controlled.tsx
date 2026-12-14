"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { useOutcome } from "@/docs/outcome"; // @outcome
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  type SnapPoint,
} from "@/components/okui/drawer";

const points: SnapPoint[] = [0.3, 0.6, 1];

// `snapPoint` with `onSnapPointChange` controls where the sheet rests, and it is independent of
// `open`. Each change says why it happened: a swipe, the handle, the keyboard or the buttons here.
export default function DrawerSnapControlledExample() {
  const outcome = useOutcome(); // @outcome
  const [snapPoint, setSnapPoint] = React.useState<SnapPoint>(0.6);
  return (
    <Drawer
      snapPoints={points}
      snapPoint={snapPoint}
      onSnapPointChange={(next, details) => {
        outcome(`${next} (${details.reason})`); // @outcome
        setSnapPoint(next);
      }}
    >
      <DrawerTrigger render={<Button variant="secondary" />}>
        Open at {String(snapPoint)}
      </DrawerTrigger>
      <DrawerContent handle="button" className="h-[calc(100dvh-3rem)]">
        <DrawerHeader>
          <DrawerTitle>Resting at {String(snapPoint)}</DrawerTitle>
          <DrawerDescription>Move it by hand or with the buttons.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex flex-wrap gap-2">
          {points.map((point) => (
            <Button
              key={String(point)}
              size="sm"
              variant={point === snapPoint ? "default" : "secondary"}
              onClick={() => setSnapPoint(point)}
            >
              {String(point)}
            </Button>
          ))}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
