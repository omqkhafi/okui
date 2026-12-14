"use client";

import * as React from "react";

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

type Line = { id: string; name: string; price: number; quantity: number };

const initial: Line[] = [
  { id: "mug", name: "Ceramic mug", price: 18, quantity: 2 },
  { id: "tote", name: "Canvas tote", price: 32, quantity: 1 },
  { id: "pen", name: "Fountain pen", price: 64, quantity: 1 },
];

// A cart that slides in from the end edge: a header, a list that scrolls, and a footer with the total
// that stays at the bottom however long the list is.
export default function DrawerContextCartExample() {
  const [lines, setLines] = React.useState(initial);
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <Drawer side="end">
      <DrawerTrigger render={<Button variant="secondary" />}>Cart ({count})</DrawerTrigger>
      <DrawerContent showClose size="lg">
        <DrawerHeader>
          <DrawerTitle>Your cart</DrawerTitle>
          <DrawerDescription>{count} items</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {lines.map((line) => (
              <li key={line.id} className="flex items-center gap-3 py-3 text-sm">
                <div className="flex flex-1 flex-col">
                  <span className="font-medium">{line.name}</span>
                  <span className="text-muted-foreground">
                    {line.quantity} × ${line.price}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${line.name}`}
                  onClick={() => setLines(lines.filter((other) => other.id !== line.id))}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </DrawerBody>
        <DrawerFooter className="sm:flex-col sm:items-stretch">
          <div className="flex justify-between text-sm font-medium">
            <span>Total</span>
            <span>${total}</span>
          </div>
          <DrawerClose render={<Button />}>Check out</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
