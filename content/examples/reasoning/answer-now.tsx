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

// `onAnswerNow` shows the button only while `running`. What the model had written stays in the line.
export default function ReasoningAnswerNowExample() {
  const [text, setText] = useState("");
  const [running, setRunning] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [started, setStarted] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);

  function ask() {
    clearInterval(timer.current);
    setText("");
    setAnswered(false);
    setStarted(true);
    setRunning(true);
    const words = THINKING.split(" ");
    let shown = 0;
    timer.current = setInterval(() => {
      shown = Math.min(words.length, shown + 1);
      setText(words.slice(0, shown).join(" "));
      if (shown >= words.length) {
        clearInterval(timer.current);
        setRunning(false);
        setAnswered(true);
      }
    }, 220);
  }

  function answerNow() {
    clearInterval(timer.current);
    setRunning(false);
    setAnswered(true);
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Answer now</CardTitle>
        <CardDescription>
          While the model thinks, a button can ask it to stop and answer.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {started ? (
          <Message from="assistant" status={running ? "streaming" : "done"}>
            <Reasoning running={running} onAnswerNow={answerNow}>
              {text ? (
                <Markdown size="sm" streaming={running}>
                  {text}
                </Markdown>
              ) : null}
            </Reasoning>
            {answered ? (
              <MessageContent>
                <Markdown size="sm">
                  {
                    "Use a **switch**: the setting saves as soon as it changes, and a switch says exactly that."
                  }
                </Markdown>
              </MessageContent>
            ) : null}
          </Message>
        ) : null}
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={ask} disabled={running}>
          Ask
        </Button>
      </CardFooter>
    </Card>
  );
}
