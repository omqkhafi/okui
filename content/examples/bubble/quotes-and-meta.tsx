"use client";

import { useEffect, useRef, useState } from "react";

import {
  Bubble,
  BubbleContent,
  BubbleMeta,
  BubbleQuote,
  type BubbleDeliveryStatus,
} from "@/components/okui/bubble";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";

const STEPS: BubbleDeliveryStatus[] = ["sending", "sent", "delivered", "read"];

export default function BubbleQuotesAndMetaExample() {
  const [highlighted, setHighlighted] = useState(false);
  const [delivery, setDelivery] = useState<BubbleDeliveryStatus>("failed");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function focusOriginal() {
    setHighlighted(true);
    const id = setTimeout(() => setHighlighted(false), 1800);
    timers.current.push(id);
  }

  function retrySend() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    STEPS.forEach((step, index) => {
      const id = setTimeout(() => setDelivery(step), index * 550);
      timers.current.push(id);
    });
  }

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <Bubble variant="secondary" align="start" selected={highlighted}>
          <BubbleContent>
            Should we keep the mobile drawer at 85% height or full screen?
            <BubbleMeta time="09:14" />
          </BubbleContent>
        </Bubble>

        <Bubble variant="default" align="end" shape="tail">
          <BubbleContent>
            <BubbleQuote author="Omar" render={<button type="button" onClick={focusOriginal} />}>
              Should we keep the mobile drawer at 85% height or full screen?
            </BubbleQuote>
            <span>Keep 85% so the backdrop still hints at the page behind it.</span>
            <BubbleMeta time="09:16" edited status="read" />
          </BubbleContent>
        </Bubble>

        <Bubble variant={delivery === "failed" ? "destructive" : "default"} align="end">
          <BubbleContent>
            {delivery === "failed"
              ? "Uploading the final token diff…"
              : "Uploaded the final token diff."}
          </BubbleContent>
          <BubbleMeta time="09:18" status={delivery} />
        </Bubble>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span role="status" className="text-xs text-muted-foreground">
          {delivery === "failed"
            ? "Press the quote to highlight the original, or retry sending."
            : `Delivery state: ${delivery}`}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={delivery === "failed" ? retrySend : () => setDelivery("failed")}
        >
          {delivery === "failed" ? "Retry" : "Simulate failure"}
        </Button>
      </CardFooter>
    </Card>
  );
}
