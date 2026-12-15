"use client";

import { useAnimationFrame, useMotionValue } from "motion/react";
import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { VoiceNote } from "@/components/okui/voice-note";

// A made-up voice: words are bursts of a few syllables with a pause between them.
function voiceAt(seconds: number) {
  const word = Math.sin(seconds * 1.3) > -0.2 ? 1 : 0;
  const syllable =
    Math.abs(Math.sin(seconds * 9.5)) * 0.6 + Math.abs(Math.sin(seconds * 5.1)) * 0.4;
  return word * syllable;
}

// The level is a `MotionValue` the page updates, so the bars follow it without rendering the page again.
export default function VoiceNoteOverviewExample() {
  const [note, setNote] = useState("No message yet.");
  const level = useMotionValue(0);
  useAnimationFrame((time) => {
    level.set(voiceAt(time / 1000));
  });
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Voice message</CardTitle>
        <CardDescription>
          Press the microphone, speak, then send or discard. The voice here is made up.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <VoiceNote
          numerals="latin"
          level={level}
          onSend={(details) => setNote(`Sent a voice message of ${details.duration} seconds.`)}
          onDiscard={() => setNote("Discarded.")}
        />
        <p role="status" className="text-sm text-muted-foreground">
          {note}
        </p>
      </CardContent>
    </Card>
  );
}
