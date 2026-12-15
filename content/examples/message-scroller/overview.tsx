"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";
import { Message, MessageContent } from "@/components/okui/message";
import { MessageScroller, MessageScrollerItem } from "@/components/okui/message-scroller";

type Turn = { id: string; from: "user" | "assistant"; text: string };

const QUESTIONS = [
  "How do I stream a reply?",
  "And how do I stop it?",
  "What about errors?",
  "Can I retry?",
];
const REPLY =
  "Pass the text so far to **Markdown** with `streaming`, and set the turn's `status` while it arrives.\n\n1. Start the request when the person sends.\n2. Append each piece to the reply.\n3. Set `status` to `done` when it ends.\n\nThe view keeps the question at the top, and follows the end only while you are at it. If you scroll up to read, it stays where you are and a button offers the way back to the latest.\n\nA long reply like this one is meant to run past the bottom of the view.";

// A new turn marked `anchor` goes near the top, with a peek of the turn before it, and the reply arrives below the view. The live edge is followed only while the view is at it. Scroll up during the reply and it lets go; the button brings you back.
export default function MessageScrollerOverviewExample() {
  const [turns, setTurns] = useState<Turn[]>([
    { id: "t0", from: "user", text: "Hello! What can you do?" },
    { id: "t1", from: "assistant", text: "I can answer questions, write code and explain it." },
  ]);
  const [busy, setBusy] = useState(false);
  const count = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function ask() {
    const n = count.current++;
    const words = REPLY.split(" ");
    let shown = 0;
    setBusy(true);
    setTurns((all) => [
      ...all,
      { id: `q${n}`, from: "user", text: QUESTIONS[n % QUESTIONS.length] ?? "" },
      { id: `a${n}`, from: "assistant", text: "" },
    ]);
    timer.current = setInterval(() => {
      shown += 3;
      setTurns((all) =>
        all.map((turn) =>
          turn.id === `a${n}` ? { ...turn, text: words.slice(0, shown).join(" ") } : turn,
        ),
      );
      if (shown >= words.length) {
        clearInterval(timer.current);
        setBusy(false);
      }
    }, 70);
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Streaming into a conversation</CardTitle>
        <CardDescription>
          Ask, and the question goes near the top while the answer fills in below.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <MessageScroller className="h-80" label="Conversation about streaming" busy={busy}>
          {turns.map((turn, index) => (
            <MessageScrollerItem key={turn.id} id={turn.id} anchor={turn.from === "user"}>
              <Message
                from={turn.from}
                status={busy && index === turns.length - 1 ? "streaming" : "done"}
              >
                <MessageContent>
                  {turn.from === "user" ? (
                    turn.text
                  ) : (
                    <Markdown size="sm" streaming={busy && index === turns.length - 1}>
                      {turn.text}
                    </Markdown>
                  )}
                </MessageContent>
              </Message>
            </MessageScrollerItem>
          ))}
        </MessageScroller>
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={ask} disabled={busy}>
          {busy ? "Answering…" : "Ask"}
        </Button>
      </CardFooter>
    </Card>
  );
}
