"use client";

import { useState } from "react";

import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReaction,
  BubbleReactions,
  type BubbleShape,
} from "@/components/okui/bubble";
import { Card, CardContent, CardFooter } from "@/components/okui/card";
import { Segmented } from "@/components/okui/segmented";
import { Switch } from "@/components/okui/switch";

export default function BubbleAlignmentAndGroupExample() {
  const [shape, setShape] = useState<BubbleShape>("tail");
  const [compact, setCompact] = useState(true);

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <BubbleGroup align="start" compact={compact}>
          <Bubble variant="secondary">
            <BubbleContent>Can you check why the registry build slowed down?</BubbleContent>
          </Bubble>
          <Bubble variant="secondary">
            <BubbleContent>It was under two seconds yesterday.</BubbleContent>
          </Bubble>
          <Bubble variant="secondary" shape={shape}>
            <BubbleContent>Found the commit and opened a diff.</BubbleContent>
            <BubbleReactions>
              <BubbleReaction label="Eyes">👀</BubbleReaction>
            </BubbleReactions>
          </Bubble>
        </BubbleGroup>

        <BubbleGroup align="end" compact={compact}>
          <Bubble variant="default">
            <BubbleContent>On it — comparing the icon manifest step now.</BubbleContent>
          </Bubble>
          <Bubble variant="default" shape={shape}>
            <BubbleContent>Fixed. Cached the AST walk and it is back to 400 ms.</BubbleContent>
          </Bubble>
        </BubbleGroup>
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-3">
        <Segmented
          size="sm"
          aria-label="Bubble shape"
          value={shape}
          onValueChange={(value) => setShape(value as BubbleShape)}
          options={[
            { value: "default", label: "Uniform" },
            { value: "tail", label: "Tail" },
          ]}
        />
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <Switch size="sm" checked={compact} onCheckedChange={setCompact} />
          <span>Compact group</span>
        </label>
      </CardFooter>
    </Card>
  );
}
