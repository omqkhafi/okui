"use client";

import { useEffect, useRef, useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import { ListIcon } from "@/lib/okui/icons/list";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { TranslateIcon } from "@/lib/okui/icons/translate";
import { UndoIcon } from "@/lib/okui/icons/undo";

const ACTIONS = [
  { id: "summary", label: "Summarize", icon: ListIcon, result: "Faster search, three bugs fixed." },
  {
    id: "translation",
    label: "Translate",
    icon: TranslateIcon,
    result: "Recherche plus rapide, trois bogues corrigés.",
  },
  {
    id: "polished",
    label: "Polish",
    icon: MagicWandIcon,
    result: "Search now answers at once, and three bugs are gone.",
  },
];
const ORIGINAL =
  "This week we made the search quite a lot faster and also fixed three bugs that people had told us about.";

// The pressed tool carries a small beam, and the card a line, until the new text arrives.
export default function BeamToolsExample() {
  const [busy, setBusy] = useState<string>();
  const [shown, setShown] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (id: string) => {
    if (busy) return;
    setBusy(id);
    timer.current = setTimeout(() => {
      setBusy(undefined);
      setShown(id);
    }, 2600);
  };
  const action = ACTIONS.find(({ id }) => id === shown);

  return (
    <Card className="w-full max-w-md">
      <Beam shape="line" active={Boolean(busy)} />
      <CardHeader>
        <CardTitle>Release note</CardTitle>
      </CardHeader>
      <CardContent>
        <p role="status" className="min-h-12">
          {action ? (
            <span lang={action.id === "translation" ? "fr" : undefined}>{action.result}</span>
          ) : (
            ORIGINAL
          )}
        </p>
      </CardContent>
      <CardFooter className="flex-wrap justify-end gap-2">
        {action ? (
          <Button variant="ghost" size="sm" onClick={() => setShown(undefined)}>
            <Icon icon={UndoIcon} />
            Original
          </Button>
        ) : null}
        {ACTIONS.map(({ id, label, icon }) => (
          <Button
            key={id}
            variant="secondary"
            size="sm"
            disabled={Boolean(busy) && busy !== id}
            focusableWhenDisabled
            onClick={() => run(id)}
          >
            <Beam shape="small" active={busy === id} />
            <Icon icon={icon} />
            {label}
          </Button>
        ))}
      </CardFooter>
    </Card>
  );
}
