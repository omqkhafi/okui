"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

export default function ButtonRippleExample() {
  const [count, setCount] = useState(0);
  // Above zero the row is tinted. Two seconds later it takes its own color back.
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(0), 2000);
    return () => clearTimeout(timer);
  }, [flash]);

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Ceramic mug</CardTitle>
        <CardDescription>Press near an edge and watch where the circle starts.</CardDescription>
      </CardHeader>
      <CardContent>
        <p
          role="status"
          className={`flex justify-between gap-3 rounded-(--ok-radius-control) px-3 py-2 text-sm transition-colors duration-700 motion-reduce:transition-none ${flash ? "bg-success/15" : "bg-muted/50"}`}
        >
          <span>
            In your cart: <span className="tabular-nums">{count}</span>
          </span>
          {flash ? <span className="font-medium text-success">Added</span> : null}
        </p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          ripple
          onClick={() => {
            setCount((value) => value + 1);
            setFlash((value) => value + 1);
          }}
        >
          Add to cart
        </Button>
      </CardFooter>
    </Card>
  );
}
