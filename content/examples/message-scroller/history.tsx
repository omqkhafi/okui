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
import { MessageScroller, MessageScrollerItem } from "@/components/okui/message-scroller";

type Turn = { id: string; from: "user" | "assistant" };

const make = (from: number, to: number): Turn[] =>
  Array.from({ length: to - from + 1 }, (_, index) => {
    const n = from + index;
    return { id: `h${n}`, from: n % 2 === 1 ? "user" : "assistant" };
  });

// Turns added above the one in view, or an image that grows, leave what the reader sees where it was.
export default function MessageScrollerHistoryExample() {
  const [first, setFirst] = useState(9);
  const turns = make(first, 16);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>History above</CardTitle>
        <CardDescription>Load earlier turns: what you are reading does not move.</CardDescription>
      </CardHeader>
      <CardContent>
        <MessageScroller className="h-72" label="Conversation about streaming" initial="end">
          {turns.map((turn) => (
            <MessageScrollerItem key={turn.id} id={turn.id}>
              <Message from={turn.from}>
                <MessageContent>
                  {turn.id.slice(1)} · Turn {turn.id.slice(1)}
                </MessageContent>
              </Message>
            </MessageScrollerItem>
          ))}
        </MessageScroller>
      </CardContent>
      <CardFooter>
        <Button
          variant="secondary"
          size="sm"
          disabled={first <= 1}
          onClick={() => setFirst((value) => Math.max(1, value - 4))}
        >
          Load earlier
        </Button>
      </CardFooter>
    </Card>
  );
}
