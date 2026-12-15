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
  "يسأل السؤال أي عنصر تحكم يناسب اختيارًا بنعم أو لا.\n\n**مربع الاختيار** لاختيار ينتظر زرًّا. و**المفتاح** لاختيار يسري فورًا.\n\nالإعداد هنا يُحفظ بمجرد تغييره، فالمفتاح مناسب.";

// يعرض `onAnswerNow` الزر ما دام `running` فقط. وما كتبه النموذج يبقى في السطر.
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
        <CardTitle>أجب الآن</CardTitle>
        <CardDescription>وقت تفكير النموذج، يستطيع زر أن يطلب منه أن يتوقف ويجيب.</CardDescription>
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
                  {"استعمل **المفتاح**: يُحفظ الإعداد فور تغييره، والمفتاح يقول ذلك بالضبط."}
                </Markdown>
              </MessageContent>
            ) : null}
          </Message>
        ) : null}
      </CardContent>
      <CardFooter>
        <Button variant="secondary" size="sm" onClick={ask} disabled={running}>
          اسأل
        </Button>
      </CardFooter>
    </Card>
  );
}
