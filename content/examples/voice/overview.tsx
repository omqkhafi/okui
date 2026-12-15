"use client";

import { useAnimationFrame, useMotionValue } from "motion/react";
import { useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";
import { Voice, type VoiceProps } from "@/components/okui/voice";

// A made-up voice: words are bursts of a few syllables with a pause between them.
function voiceAt(seconds: number) {
  const word = Math.sin(seconds * 1.3) > -0.2 ? 1 : 0;
  const syllable =
    Math.abs(Math.sin(seconds * 9.5)) * 0.6 + Math.abs(Math.sin(seconds * 5.1)) * 0.4;
  return word * syllable;
}

// The voice here is a `MotionValue` that the page updates every frame, so the picture follows it without rendering the page again.
export default function VoiceOverviewExample() {
  const [type, setType] = useState<NonNullable<VoiceProps["type"]>>("orb");
  const [state, setState] = useState<NonNullable<VoiceProps["state"]>>("speaking");
  const [mood, setMood] = useState("off");
  const [lean, setLean] = useState("off");
  const [playing, setPlaying] = useState(true);
  const activity = useMotionValue(0);
  useAnimationFrame((time) => {
    activity.set(playing ? voiceAt(time / 1000) : 0);
  });
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Playground</CardTitle>
        <CardDescription>
          Pick a shape and a state. The voice is made up, like someone saying words.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid items-center gap-8 sm:grid-cols-[1fr_auto]">
        <div className="flex min-h-72 flex-col items-center justify-center gap-6">
          <Voice
            type={type}
            state={state}
            activity={activity}
            active={playing}
            emotion={mood === "positive" ? 1 : mood === "negative" ? -1 : 0}
            direction={lean === "left" ? -1 : lean === "right" ? 1 : 0}
            size="lg"
          />
          <Button
            variant="secondary"
            size="sm"
            agentConfirm={false}
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? "Pause" : "Play"}
          </Button>
        </div>
        <div className="flex flex-col gap-4 text-sm text-muted-foreground">
          <div className="flex flex-col gap-2">
            Shape
            <Segmented
              aria-label="Shape"
              value={type}
              onValueChange={(value) => setType(value ?? "orb")}
            >
              <SegmentedItem value="orb">Orb</SegmentedItem>
              <SegmentedItem value="ring">Ring</SegmentedItem>
              <SegmentedItem value="mono">Mono</SegmentedItem>
            </Segmented>
          </div>
          <div className="flex flex-col gap-2">
            State
            <Segmented
              aria-label="State"
              value={state}
              onValueChange={(value) => setState(value ?? "idle")}
            >
              <SegmentedItem value="idle">Idle</SegmentedItem>
              <SegmentedItem value="listening">Listening</SegmentedItem>
              <SegmentedItem value="speaking">Speaking</SegmentedItem>
              <SegmentedItem value="processing">Thinking</SegmentedItem>
            </Segmented>
          </div>
          <div className="flex flex-col gap-2">
            Mood
            <Segmented
              aria-label="Mood"
              value={mood}
              onValueChange={(value) => setMood(value ?? "off")}
            >
              <SegmentedItem value="off">Off</SegmentedItem>
              <SegmentedItem value="positive">Positive</SegmentedItem>
              <SegmentedItem value="negative">Negative</SegmentedItem>
            </Segmented>
          </div>
          <div className="flex flex-col gap-2">
            Lean
            <Segmented
              aria-label="Lean"
              value={lean}
              onValueChange={(value) => setLean(value ?? "off")}
            >
              <SegmentedItem value="off">Off</SegmentedItem>
              <SegmentedItem value="left">Left</SegmentedItem>
              <SegmentedItem value="right">Right</SegmentedItem>
            </Segmented>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
