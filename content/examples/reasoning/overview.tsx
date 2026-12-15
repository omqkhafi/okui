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
import { Reasoning } from "@/components/okui/reasoning";

const THINKING =
  "The question asks which control to use for a yes or no choice.\n\nA **checkbox** is for a choice that waits for a button. A **switch** is for one that takes effect at once.\n\nThe setting here saves as you change it, so a switch fits.";
const ANSWER =
  "Use a **switch**: the setting saves as soon as it changes, and a switch says exactly that.";

// Pass the text as children while it arrives and set `running` until it ends. With no text yet it is a plain line. Measure the duration where the reply is made, and pass it when it is done.
export default function ReasoningOverviewExample() {
  const [thinking, setThinking] = useState("");
  const [answer, setAnswer] = useState("");
  const [phase, setPhase] = useState<"idle" | "thinking" | "answering" | "done">("idle");
  const [seconds, setSeconds] = useState<number>();
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function ask() {
    clearInterval(timer.current);
    setThinking("");
    setAnswer("");
    setSeconds(undefined);
    setPhase("thinking");
    const think = THINKING.split(" ");
    const reply = ANSWER.split(" ");
    const started = Date.now();
    let shown = 0;
    let answering = false;
    timer.current = setInterval(() => {
      shown += 2;
      const into = shown - think.length - 6;
      if (into <= 0) {
        setThinking(think.slice(0, shown).join(" "));
        return;
      }
      if (!answering) {
        answering = true;
        setThinking(THINKING);
        setSeconds((Date.now() - started) / 1000);
        setPhase("answering");
      }
      setAnswer(reply.slice(0, into).join(" "));
      if (into >= reply.length) {
        clearInterval(timer.current);
        setPhase("done");
      }
    }, 90);
  }

  const busy = phase === "thinking" || phase === "answering";
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A model that thinks</CardTitle>
        <CardDescription>
          Start it: the line opens while the thinking arrives, and folds when it ends.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {phase === "idle" ? null : (
          <Message from="assistant" status={busy ? "streaming" : "done"}>
            <Reasoning running={phase === "thinking"} duration={seconds}>
              {thinking ? (
                <Markdown size="sm" streaming={phase === "thinking"}>
                  {thinking}
                </Markdown>
              ) : null}
            </Reasoning>
            {answer ? (
              <MessageContent>
                <Markdown size="sm" streaming={phase === "answering"}>
                  {answer}
                </Markdown>
              </MessageContent>
            ) : null}
          </Message>
        )}
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={ask} disabled={busy}>
          {busy ? "Thinking…" : phase === "idle" ? "Ask" : "Ask again"}
        </Button>
      </CardFooter>
    </Card>
  );
}
