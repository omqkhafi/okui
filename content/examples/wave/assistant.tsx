"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { Wave } from "@/components/okui/wave";
import { ListCheckIcon } from "@/lib/okui/icons/list-check";
import { ListIcon } from "@/lib/okui/icons/list";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { TranslateIcon } from "@/lib/okui/icons/translate";

const ASKS = [
  {
    id: "summary",
    name: "Summarize",
    icon: ListIcon,
    answer: "The team ships the new search on Sunday and reviews billing next week.",
  },
  {
    id: "tasks",
    name: "List the tasks",
    icon: ListCheckIcon,
    answer: "Sara writes the release note. Omar checks the invoices. Both by Thursday.",
  },
  {
    id: "translation",
    name: "Translate to French",
    icon: TranslateIcon,
    answer: "L'équipe publie la nouvelle recherche dimanche.",
  },
];

// Out from the pressed suggestion: the answer opens where the question was asked.
export default function WaveAssistantExample() {
  const [asked, setAsked] = useState<string>();
  const ask = ASKS.find(({ id }) => id === asked);

  return (
    <Card className="w-full max-w-sm py-0">
      <Wave screen={asked ?? "ask"} type="center">
        <div className="flex min-h-72 flex-col gap-3 p-6">
          <p className="flex items-center gap-2 font-semibold">
            <Icon icon={ask?.icon ?? MagicWandIcon} />
            {ask?.name ?? "Assistant"}
          </p>
          {ask ? (
            <>
              <p
                role="status"
                className="rounded-(--ok-radius-surface) bg-muted/50 p-4"
                lang={ask.id === "translation" ? "fr" : undefined}
              >
                {ask.answer}
              </p>
              <Button
                variant="ghost"
                className="mt-auto self-end"
                onClick={() => setAsked(undefined)}
              >
                Ask again
              </Button>
            </>
          ) : (
            <>
              <p className="text-muted-foreground">What should I do with this meeting note?</p>
              {ASKS.map(({ id, name, icon }) => (
                <Button
                  key={id}
                  variant="secondary"
                  size="lg"
                  fullWidth
                  className="justify-start"
                  onClick={() => setAsked(id)}
                >
                  <Icon icon={icon} />
                  {name}
                </Button>
              ))}
            </>
          )}
        </div>
      </Wave>
    </Card>
  );
}
