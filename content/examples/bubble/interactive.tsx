"use client";

import { useState } from "react";

import { Bubble, BubbleContent, BubbleGroup } from "@/components/okui/bubble";
import { Button } from "@/components/okui/button";
import { Card, CardContent, CardFooter } from "@/components/okui/card";

const SUGGESTIONS = [
  {
    prompt: "I forgot my password",
    reply: "A reset link is on its way to your verified email address.",
  },
  {
    prompt: "Help with my subscription",
    reply: "Your workspace is on the Pro plan, renewing on the 1st of next month.",
  },
  {
    prompt: "Talk to a person",
    reply: "Connecting you to support — average wait time is under two minutes.",
  },
] as const;

export default function BubbleInteractiveExample() {
  const [picked, setPicked] = useState<(typeof SUGGESTIONS)[number] | null>(null);

  return (
    <Card className="w-full max-w-lg">
      <CardContent className="flex flex-col gap-4">
        <Bubble variant="secondary" align="start" shape="tail">
          <BubbleContent>How can I help you today?</BubbleContent>
        </Bubble>

        {picked ? (
          <>
            <Bubble variant="default" align="end" shape="tail">
              <BubbleContent>{picked.prompt}</BubbleContent>
            </Bubble>
            <Bubble variant="secondary" align="start" shape="tail">
              <BubbleContent>{picked.reply}</BubbleContent>
            </Bubble>
          </>
        ) : (
          <BubbleGroup align="end" compact={false}>
            {SUGGESTIONS.map((item) => (
              <Bubble key={item.prompt} variant="muted" align="end">
                <BubbleContent render={<button type="button" onClick={() => setPicked(item)} />}>
                  {item.prompt}
                </BubbleContent>
              </Bubble>
            ))}
          </BubbleGroup>
        )}
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <span role="status" className="text-xs text-muted-foreground">
          {picked ? `Selected: ${picked.prompt}` : "Pick a quick reply bubble."}
        </span>
        {picked ? (
          <Button variant="ghost" size="sm" onClick={() => setPicked(null)}>
            Start over
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  );
}
