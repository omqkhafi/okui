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
  {
    value: "merge",
    label: "Merge now",
    description: "Runs the migration on the shared database.",
    risk: "high",
  },
  {
    value: "pr",
    label: "Open a pull request",
    description: "Waits for a review before anything runs.",
    risk: "low",
    recommended: true,
  },
  { value: "later", label: "Not yet", description: "Keeps the branch and stops here." },
];

// `instant` makes a press the answer. `risk` and `recommended` are written beside each choice, and
// `onUndo` with `undoSeconds` adds Undo to the line that keeps the answer.
export default function QuestionDecideExample() {
  const [answer, setAnswer] = useState<QuestionAnswer | null>(null);
  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>A decision</CardTitle>
        <CardDescription>
          Press a button or its number. The answer folds into a line that keeps what you chose and
          its risk, and Undo stays for ten seconds.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Question
          variant="bare"
          instant
          title="Merge the migration into main?"
          description="12 files change and the users table gets a new column."
          options={OPTIONS}
          state={answer ? "answered" : "asking"}
          answer={answer ?? undefined}
          onSubmit={setAnswer}
          undoSeconds={10}
          onUndo={() => setAnswer(null)}
        />
      </CardContent>
      {answer ? (
        <CardFooter>
          <Button variant="ghost" size="sm" agentConfirm={false} onClick={() => setAnswer(null)}>
            Ask again
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
