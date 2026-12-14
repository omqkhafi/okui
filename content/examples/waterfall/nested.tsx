"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  createWaterfallController,
  Waterfall,
  type WaterfallNode,
} from "@/components/okui/waterfall";
import { useOutcome } from "@/docs/outcome"; // @outcome

const trace: WaterfallNode[] = [
  {
    value: "checkout",
    label: "POST /checkout",
    start: 0,
    duration: 920,
    children: [
      { value: "auth", label: "auth.verify", start: 12, duration: 64 },
      {
        value: "cart",
        label: "cart.load",
        start: 80,
        duration: 310,
        children: [
          { value: "cart-db", label: "db.query carts", start: 96, duration: 140 },
          { value: "prices", label: "pricing.quote", start: 240, duration: 136 },
        ],
      },
      {
        value: "payment",
        label: "payments.charge",
        start: 400,
        duration: 470,
        children: [
          { value: "fraud", label: "fraud.score", start: 410, duration: 120 },
          { value: "gateway", label: "gateway.capture", start: 540, duration: 310 },
        ],
      },
      { value: "email", label: "email.enqueue", start: 880, duration: 30 },
    ],
  },
];

// A span with `children` opens and closes: press its arrow, or press Right and Left on its row
// (they swap in an RTL page). Without `expanded` the waterfall renders every row and hides the ones
// inside a closed span. Pressing a row, or Enter or Space on it, selects it. A controller opens
// everything from outside.
export default function WaterfallNestedExample() {
  const outcome = useOutcome(); // @outcome
  const [spans] = React.useState(() => createWaterfallController());
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => spans.expandAll()}>
          Expand all
        </Button>
        <Button size="sm" variant="secondary" onClick={() => spans.collapseAll()}>
          Collapse all
        </Button>
      </div>
      <Waterfall
        aria-label="Checkout trace"
        items={trace}
        controller={spans}
        defaultExpanded={["checkout"]}
        onValueChange={outcome} // @outcome
      />
    </div>
  );
}
