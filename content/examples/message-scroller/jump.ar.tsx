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

// للأدوار معرّفات ثابتة، فيمكن الانتقال إلى أي منها، ويُبلَّغ بالذي في الأعلى.
export default function MessageScrollerJumpExample() {
  const scroller = useMessageScroller();
  const [current, setCurrent] = useState<string | null>(null);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الانتقال إلى دور</CardTitle>
        <CardDescription>انتقل إلى أي دور بمعرّفه، وانظر أيها في الأعلى.</CardDescription>
      </CardHeader>
      <CardContent>
        <MessageScroller
          className="h-72"
          label="محادثة عن البثّ"
          controller={scroller}
          initial="end"
          onCurrentChange={setCurrent}
        >
          {TURNS.map((n) => (
            <MessageScrollerItem key={n} id={`j${n}`}>
              <Message from={n % 2 === 1 ? "user" : "assistant"}>
                <MessageContent>
                  {n} · الدور {n}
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
            اذهب إلى الدور {n}
          </Button>
        ))}
        <span className="text-sm text-muted-foreground" aria-live="polite">
          في الأعلى: {current?.slice(1) ?? "-"}
        </span>
      </CardFooter>
    </Card>
  );
}
