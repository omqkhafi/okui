"use client";

import { useState } from "react";

import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleMeta,
  BubbleQuote,
  BubbleReaction,
  BubbleReactions,
} from "@/components/okui/bubble";
import { Card, CardContent } from "@/components/okui/card";

export default function BubbleOverviewExample() {
  const [liked, setLiked] = useState(true);
  const [sparked, setSparked] = useState(false);

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <BubbleGroup align="start">
          <Bubble variant="secondary">
            <BubbleContent>
              I grouped consecutive turns, switched sides by reading direction, and kept every
              surface flat.
            </BubbleContent>
          </Bubble>
          <Bubble variant="secondary" shape="tail">
            <BubbleContent>
              Arabic and English each sit on their own side inside the same thread.
              <BubbleMeta time="14:02" />
            </BubbleContent>
          </Bubble>
        </BubbleGroup>

        <Bubble variant="default" align="end" shape="tail">
          <BubbleContent>
            <BubbleQuote author="Nadia">
              Arabic and English each sit on their own side inside the same thread.
            </BubbleQuote>
            <span>Ready to ship. Drop the reactions on the edge too.</span>
            <BubbleMeta time="14:03" status="read" />
          </BubbleContent>
          <BubbleReactions>
            <BubbleReaction
              label="Thumbs up"
              count={liked ? 2 : 1}
              pressed={liked}
              onPressedChange={setLiked}
            >
              👍
            </BubbleReaction>
            <BubbleReaction
              label="Sparkles"
              count={sparked ? 1 : 0}
              pressed={sparked}
              onPressedChange={setSparked}
            >
              ✨
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>
      </CardContent>
    </Card>
  );
}
