"use client";

import { DoubtButton } from "@/components/okui/doubt-button";

const CASES = [
  { code: "1 question", label: "Log out", questions: ["Log out now?"], done: "Logged out" },
  {
    code: "3 questions",
    label: "Reset the workspace",
    questions: ["Reset everything?", "Your settings go too", "Last chance. Reset?"],
    done: "Reset",
  },
];

// The questions are yours. One is a light check; a longer chain is for what cannot come back.
export default function DoubtButtonQuestionsExample() {
  return (
    <div className="grid w-full max-w-lg grid-cols-1 gap-4 sm:grid-cols-2">
      {CASES.map(({ code, label, questions, done }) => (
        <figure key={code} className="flex flex-col gap-2">
          <div className="flex min-h-20 items-center justify-center rounded-(--ok-radius-surface-lg) bg-card p-4 shadow-md">
            <DoubtButton confirmations={questions} successText={done}>
              {label}
            </DoubtButton>
          </div>
          <figcaption className="text-center">
            <code dir="ltr" className="text-xs text-muted-foreground">
              {code}
            </code>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
