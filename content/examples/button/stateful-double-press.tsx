"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ButtonStatefulDoublePressExample() {
  const [orders, setOrders] = useState(0);

  async function order() {
    await wait(1500);
    setOrders((count) => count + 1);
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Button loadingText="Placing the order" onClick={order}>
        Place order
      </Button>
      <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
        Orders placed: {orders}
      </p>
    </div>
  );
}
