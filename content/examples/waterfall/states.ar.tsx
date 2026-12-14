"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Waterfall, type WaterfallNode } from "@/components/okui/waterfall";

const spans: WaterfallNode[] = [
  { value: "dns", label: "dns.lookup", start: 0, duration: 40 },
  { value: "tls", label: "tls.handshake", start: 40, duration: 120 },
  { value: "request", label: "http.request", start: 160, duration: 90 },
  { value: "body", label: "http.body", start: 250, duration: 310 },
];

type State = "ready" | "loading" | "empty";

// `loading` puts placeholders where the rows will be and tells a screen reader it is loading;
// `loadingRows` sets how many. A waterfall with no `items` shows `empty`, or a sentence in the
// language of the page. Neither renders a grid with no rows.
export default function WaterfallStatesExample() {
  const [state, setState] = React.useState<State>("loading");
  const choices: [State, string][] = [
    ["loading", "جارٍ التحميل"],
    ["ready", "تم التحميل"],
    ["empty", "فارغ"],
  ];
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {choices.map(([choice, label]) => (
          <Button
            key={choice}
            size="sm"
            variant={state === choice ? "default" : "secondary"}
            aria-pressed={state === choice}
            onClick={() => setState(choice)}
          >
            {label}
          </Button>
        ))}
      </div>
      <Waterfall
        aria-label="الاتصال"
        items={state === "empty" ? [] : spans}
        loading={state === "loading"}
        loadingRows={4}
      />
    </div>
  );
}
