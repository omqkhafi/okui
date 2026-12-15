"use client";

import { useAnimationFrame, useMotionValue } from "motion/react";
import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { VoiceNote } from "@/components/okui/voice-note";

function voiceAt(seconds: number) {
  const word = Math.sin(seconds * 1.3) > -0.2 ? 1 : 0;
  const syllable =
    Math.abs(Math.sin(seconds * 9.5)) * 0.6 + Math.abs(Math.sin(seconds * 5.1)) * 0.4;
  return word * syllable;
}

// `reason` says why it sent: `send` for the button, `limit` for the clock.
export default function VoiceNoteLimitExample() {
  const [note, setNote] = useState("No message yet.");
  const level = useMotionValue(0);
  useAnimationFrame((time) => {
    level.set(voiceAt(time / 1000));
  });
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>With a limit</CardTitle>
        <CardDescription>
          `maxDuration` ends the recording and sends it. This one stops at five seconds.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <VoiceNote
          numerals="latin"
          level={level}
          maxDuration={5}
          onSend={(details) =>
            setNote(
              details.reason === "limit"
                ? `The limit ended it and sent it after ${details.duration} seconds.`
                : `Sent a voice message of ${details.duration} seconds.`,
            )
          }
          onDiscard={() => setNote("Discarded.")}
        />
        <p role="status" className="text-sm text-muted-foreground">
          {note}
        </p>
      </CardContent>
    </Card>
  );
}
