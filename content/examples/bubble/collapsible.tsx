"use client";

import { useEffect, useRef, useState } from "react";

import { Bubble, BubbleContent, BubbleMeta, BubbleTyping } from "@/components/okui/bubble";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/okui/collapsible";

const SUMMARY =
  "The accessibility review found two focus states that were too subtle in dark mode across dialogs and menus.";
const DETAILS =
  "Both paths now use CONTROL_FOCUS with a 1px ring at 3:1 contrast and expand to 2px under prefers-contrast: more. Keyboard focus returns to the invoking trigger on Escape.";

export default function BubbleCollapsibleExample() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [replyShown, setReplyShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function simulateReply() {
    clearTimeout(timer.current);
    setReplyShown(false);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setReplyShown(true);
    }, 1200);
  }

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <Bubble variant="default" align="end">
          <BubbleContent>Summarize the accessibility review findings.</BubbleContent>
        </Bubble>

        <Bubble variant="secondary" align="start" shape="tail">
          <BubbleContent>
            <Collapsible open={open} onOpenChange={setOpen}>
              <p>{SUMMARY}</p>
              <CollapsiblePanel>
                <p className="pt-2">{DETAILS}</p>
              </CollapsiblePanel>
              <CollapsibleTrigger
                indicator={false}
                className="mt-1 h-auto min-h-0 px-0 py-0 text-xs font-medium text-primary hover:underline"
              >
                {open ? "Show less" : "Show more"}
              </CollapsibleTrigger>
            </Collapsible>
            <BubbleMeta time="11:20" />
          </BubbleContent>
        </Bubble>

        {typing ? (
          <Bubble variant="secondary" align="start">
            <BubbleTyping sender="Nadia" />
          </Bubble>
        ) : replyShown ? (
          <Bubble variant="secondary" align="start" shape="tail">
            <BubbleContent>
              Verified in both light and dark modes — ready to merge.
              <BubbleMeta time="11:21" />
            </BubbleContent>
          </Bubble>
        ) : null}
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {typing ? "Nadia is typing…" : "Expand the note or preview a live typing indicator."}
        </span>
        <Button variant="ghost" size="sm" disabled={typing} onClick={simulateReply}>
          {replyShown ? "Replay typing" : "Simulate typing"}
        </Button>
      </CardFooter>
    </Card>
  );
}
