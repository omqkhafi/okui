"use client";

import { useAnimationFrame, useMotionValue } from "motion/react";
import { useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Input } from "@/components/okui/input";
import { VoiceNote } from "@/components/okui/voice-note";

function voiceAt(seconds: number) {
  const word = Math.sin(seconds * 1.3) > -0.2 ? 1 : 0;
  const syllable =
    Math.abs(Math.sin(seconds * 9.5)) * 0.6 + Math.abs(Math.sin(seconds * 5.1)) * 0.4;
  return word * syllable;
}

// Hide the field with `recording` while it records: the bar is as wide as its container.
export default function VoiceNoteComposerExample() {
  const [recording, setRecording] = useState(false);
  const level = useMotionValue(0);
  useAnimationFrame((time) => {
    level.set(voiceAt(time / 1000));
  });
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>In a composer</CardTitle>
        <CardDescription>
          The bar takes the place of the field while it records, and the field comes back after.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          {recording ? null : (
            <Input aria-label="Message" placeholder="Message" className="flex-1" />
          )}
          <VoiceNote
            numerals="latin"
            recording={recording}
            onRecordingChange={setRecording}
            level={level}
          />
        </div>
      </CardContent>
    </Card>
  );
}
