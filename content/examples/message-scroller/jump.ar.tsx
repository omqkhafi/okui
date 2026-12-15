"use client";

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
import { useOutcome } from "@/docs/outcome"; // @outcome

const TURNS = Array.from({ length: 14 }, (_, index) => index + 1);

// للأدوار معرّفات ثابتة، فيمكن الانتقال إلى أي منها، ويُبلَّغ بالذي في الأعلى.
export default function MessageScrollerJumpExample() {
  const outcome = useOutcome(); // @outcome
  const scroller = useMessageScroller();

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
          onCurrentChange={(id) => outcome({ atTheTop: id })} // @outcome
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
          <Button key={n} variant="ghost" size="sm" onClick={() => scroller.scrollToItem(`j${n}`)}>
            اذهب إلى الدور {n}
          </Button>
        ))}
      </CardFooter>
    </Card>
  );
}
