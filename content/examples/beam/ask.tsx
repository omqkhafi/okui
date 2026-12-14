"use client";

import { useEffect, useRef, useState } from "react";

import { Beam } from "@/components/okui/beam";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { Icon } from "@/components/okui/icon";
import { MagicWandIcon } from "@/lib/okui/icons/magic-wand";
import { SendIcon } from "@/lib/okui/icons/send";

// The card's edge travels while the assistant thinks, and waves as the answer lands.
export default function BeamAskExample() {
  const [question, setQuestion] = useState("What changed this week?");
  const [phase, setPhase] = useState<"idle" | "thinking" | "answered">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const ask = () => {
    if (!question.trim() || phase === "thinking") return;
    setPhase("thinking");
    timer.current = setTimeout(() => setPhase("answered"), 3200);
  };

  return (
    <Card className="w-full max-w-md">
      <Beam active={phase === "thinking"} finish="wave" />
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon icon={MagicWandIcon} />
          Assistant
        </CardTitle>
        <CardDescription role="status">
          {phase === "thinking"
            ? "Thinking…"
            : phase === "answered"
              ? "Answered."
              : "Ask about your project."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {phase === "answered" ? (
          <p className="rounded-(--ok-radius-control) bg-muted/50 px-3 py-2">
            Two releases, 14 fixes and a faster search.
          </p>
        ) : null}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            ask();
          }}
        >
          <InputGroup variant="soft" fullWidth size="xl">
            <InputGroupInput
              aria-label="Question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
            />
            <InputGroupAddon align="inline-end">
              <Button
                type="submit"
                size="icon-sm"
                variant="ghost"
                aria-label="Send"
                disabled={phase === "thinking"}
                focusableWhenDisabled
              >
                <Icon icon={SendIcon} />
              </Button>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </CardContent>
    </Card>
  );
}
