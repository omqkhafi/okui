"use client";

import { useAnimationFrame, useMotionValue } from "motion/react";
import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { VoiceOrb } from "@/components/okui/voice-orb";

// A made-up voice: words are bursts of a few syllables with a pause between them.
function voiceAt(seconds: number) {
  const word = Math.sin(seconds * 1.3) > -0.2 ? 1 : 0;
  const syllable =
    Math.abs(Math.sin(seconds * 9.5)) * 0.6 + Math.abs(Math.sin(seconds * 5.1)) * 0.4;
  return word * syllable;
}

// `activity` is a `MotionValue` here, so the orb follows the level without rendering the page again.
export default function VoiceOrbOverviewExample() {
  const [talking, setTalking] = useState(false);
  const activity = useMotionValue(0);
  useAnimationFrame((time) => {
    activity.set(talking ? voiceAt(time / 1000) : 0);
  });
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>A voice conversation</CardTitle>
        <CardDescription>
          The orb follows a level you give it. Here the level is made up, like a voice saying words.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6 py-6">
        <VoiceOrb
          size="lg"
          activity={activity}
          active
          aria-label={talking ? "Speaking" : "Waiting"}
          className="my-6"
        />
        <Button
          variant="secondary"
          size="sm"
          agentConfirm={false}
          onClick={() => setTalking((value) => !value)}
        >
          {talking ? "Stop" : "Start talking"}
        </Button>
      </CardContent>
    </Card>
  );
}
