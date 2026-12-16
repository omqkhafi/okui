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
import { Question, type QuestionAnswer, type QuestionOption } from "@/components/okui/question";

const OPTIONS: QuestionOption[] = [
  { value: "next", label: "Next.js", description: "Server rendering and routes in one app" },
  { value: "vite", label: "Vite", description: "A fast build for a static site" },
  { value: "astro", label: "Astro", description: "Mostly content, little script" },
];

// The answer comes back as `{ values, text }`. Set `state` to `answered` with the `answer` and it folds into a line.
export default function QuestionOverviewExample() {
  const [answer, setAnswer] = useState<QuestionAnswer | null>(null);
  const [round, setRound] = useState(0);
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Before it starts</CardTitle>
        <CardDescription>
          The model needs one decision. Pick a choice, or write your own, and send it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Question
          variant="bare"
          key={round}
          title="Which framework should I use for the docs site?"
          description="This decides the folder layout and the build tool."
          options={OPTIONS}
          other
          state={answer ? "answered" : "asking"}
          answer={answer ?? undefined}
          onSubmit={setAnswer}
        />
      </CardContent>
      {answer ? (
        <CardFooter>
          <Button
            variant="ghost"
            size="sm"
            agentConfirm={false}
            onClick={() => {
              setAnswer(null);
              setRound((value) => value + 1);
            }}
          >
            Ask again
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
