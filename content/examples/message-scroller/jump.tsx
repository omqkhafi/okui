"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Message, MessageContent } from "@/components/okui/message";
import {
  MessageScroller,
  MessageScrollerItem,
  useMessageScroller,
} from "@/components/okui/message-scroller";

const TURNS = Array.from({ length: 14 }, (_, index) => index + 1);

// Turns have stable ids, so any of them can be scrolled to, and the one at the top is reported.
export default function MessageScrollerJumpExample() {
  const scroller = useMessageScroller();
  const [current, setCurrent] = useState<string | null>(null);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Jump to a turn</CardTitle>
        <CardDescription>
          Scroll to any turn by its id, and see which one is at the top.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <MessageScroller
          className="h-72"
          label="Conversation about streaming"
          controller={scroller}
          initial="end"
          onCurrentChange={setCurrent}
        >
          {TURNS.map((n) => (
            <MessageScrollerItem key={n} id={`j${n}`}>
              <Message from={n % 2 === 1 ? "user" : "assistant"}>
                <MessageContent>
                  {n} · Turn {n}
                </MessageContent>
              </Message>
            </MessageScrollerItem>
          ))}
        </MessageScroller>
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        {[1, 5, 10].map((n) => (
          <Button
            key={n}
            variant="secondary"
            size="sm"
            onClick={() => scroller.scrollToItem(`j${n}`)}
          >
            Go to turn {n}
          </Button>
        ))}
        <span className="text-sm text-muted-foreground" aria-live="polite">
          At the top: {current?.slice(1) ?? "-"}
        </span>
      </CardFooter>
    </Card>
  );
}
