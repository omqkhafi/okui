"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import {
  createWaterfallController,
  Waterfall,
  type WaterfallNode,
} from "@/components/okui/waterfall";

const trace: WaterfallNode[] = [
  {
    value: "request",
    label: "GET /orders",
    start: 0,
    duration: 540,
    children: [
      { value: "auth", label: "auth.verify", start: 8, duration: 50 },
      {
        value: "query",
        label: "orders.query",
        start: 70,
        duration: 380,
        children: [
          { value: "cache", label: "cache.lookup", start: 76, duration: 30 },
          { value: "db", label: "db.select orders", start: 110, duration: 320 },
        ],
      },
      { value: "render", label: "json.render", start: 460, duration: 70 },
    ],
  },
];

// A controller drives the waterfall from anywhere: open or close every span, change the selection,
// or reveal a span, which opens its ancestors and focuses its row. Pass `items` so the controller
// knows the spans inside closed ones.
export default function WaterfallControllerExample() {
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
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            spans.setValue("db");
            spans.reveal("db");
          }}
        >
          Find the slow query
        </Button>
      </div>
      <Waterfall aria-label="Orders request" items={trace} controller={spans} />
    </div>
  );
}
