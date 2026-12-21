"use client";

import { useState } from "react";

import {
  Bubble,
  BubbleContent,
  BubbleReaction,
  BubbleReactions,
  type BubbleAppearance,
} from "@/components/okui/bubble";
import { Card, CardContent, CardFooter } from "@/components/okui/card";
import { Markdown } from "@/components/okui/markdown";
import { Segmented } from "@/components/okui/segmented";

export default function BubbleVariantsExample() {
  const [appearance, setAppearance] = useState<BubbleAppearance>("soft");

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-3">
        <Bubble variant="default">
          <BubbleContent>Primary fill (`default`), typically for the current sender.</BubbleContent>
        </Bubble>
        <Bubble variant="secondary">
          <BubbleContent>Neutral fill (`secondary`) for incoming messages.</BubbleContent>
        </Bubble>
        <Bubble variant="muted">
          <BubbleContent>Lower-emphasis fill (`muted`) for supporting notes.</BubbleContent>
        </Bubble>
        <Bubble variant="tinted">
          <BubbleContent>
            Subtle primary tint (`tinted`) derived from the theme accent.
          </BubbleContent>
        </Bubble>
        <Bubble variant="info" appearance={appearance}>
          <BubbleContent>Deployment queued on staging (`info`).</BubbleContent>
        </Bubble>
        <Bubble variant="success" appearance={appearance}>
          <BubbleContent>All 142 checks passed (`success`).</BubbleContent>
        </Bubble>
        <Bubble variant="warning" appearance={appearance}>
          <BubbleContent>API quota reached 85% (`warning`).</BubbleContent>
        </Bubble>
        <Bubble variant="destructive" appearance={appearance}>
          <BubbleContent>Build failed with exit code 1 (`destructive`).</BubbleContent>
          <BubbleReactions>
            <BubbleReaction label="Fire">🔥</BubbleReaction>
          </BubbleReactions>
        </Bubble>
        <Bubble variant="ghost">
          <BubbleContent>
            <Markdown size="sm">
              {
                "**Ghost** removes the frame and width cap so assistant replies, lists, and `inline code` span the full row."
              }
            </Markdown>
          </BubbleContent>
        </Bubble>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span className="text-xs text-muted-foreground">Status tone appearance</span>
        <Segmented
          size="sm"
          aria-label="Status tone appearance"
          value={appearance}
          onValueChange={(value) => setAppearance(value as BubbleAppearance)}
          options={[
            { value: "soft", label: "Soft" },
            { value: "solid", label: "Solid" },
          ]}
        />
      </CardFooter>
    </Card>
  );
}
