"use client";

import { useState } from "react";

import { Bubble, BubbleContent, BubbleReaction, BubbleReactions } from "@/components/okui/bubble";
import { Card, CardContent } from "@/components/okui/card";

export default function BubbleReactionsExample() {
  const [counts, setCounts] = useState({ up: 3, wow: 1, party: 2 });
  const [mine, setMine] = useState({ up: true, wow: false, party: false });
  const [confirmed, setConfirmed] = useState(false);

  function toggle(key: keyof typeof counts) {
    const next = !mine[key];
    setMine((prev) => ({ ...prev, [key]: next }));
    setCounts((prev) => ({ ...prev, [key]: prev[key] + (next ? 1 : -1) }));
  }

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-5">
        <Bubble variant="default" align="end">
          <BubbleContent>I do not need tests, I know my code works.</BubbleContent>
          <BubbleReactions side="bottom" align="end">
            <BubbleReaction
              label="Thumbs up"
              count={counts.up}
              pressed={mine.up}
              onPressedChange={() => toggle("up")}
            >
              👍
            </BubbleReaction>
            <BubbleReaction
              label="Surprised"
              count={counts.wow}
              pressed={mine.wow}
              onPressedChange={() => toggle("wow")}
            >
              😮
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>

        <Bubble variant="secondary" align="start">
          <BubbleContent>
            All 142 tests passed on the first run. Anchored to the top edge here.
          </BubbleContent>
          <BubbleReactions side="top" align="start">
            <BubbleReaction
              label="Celebration"
              count={counts.party}
              pressed={mine.party}
              onPressedChange={() => toggle("party")}
            >
              🎉
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>

        <Bubble variant={confirmed ? "success" : "tinted"} align="start">
          <BubbleContent>
            {confirmed
              ? "Command ran cleanly: 4 items synced."
              : "Are you sure you want to sync the registry now?"}
          </BubbleContent>
          <BubbleReactions side="bottom" align="end">
            <BubbleReaction
              label={confirmed ? "Reset confirmation" : "Yes, run it"}
              pressed={confirmed}
              onPressedChange={setConfirmed}
            >
              {confirmed ? "Reset" : "Yes, run it"}
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>
      </CardContent>
    </Card>
  );
}
