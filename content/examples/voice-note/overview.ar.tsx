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

// المستوى `MotionValue` تحدّثها الصفحة، فتتبعه الأعمدة دون أن تُرسم الصفحة من جديد.
export default function VoiceNoteOverviewExample() {
  const [note, setNote] = useState("لا رسالة بعد.");
  const level = useMotionValue(0);
  useAnimationFrame((time) => {
    level.set(voiceAt(time / 1000));
  });
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>رسالة صوتية</CardTitle>
        <CardDescription>
          اضغط الميكروفون وتحدث، ثم أرسل أو تجاهل. والصوت هنا مصطنع.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <VoiceNote
          numerals="arabic"
          level={level}
          onSend={(details) => setNote(`أُرسلت رسالة صوتية مدتها ${details.duration} ثانية.`)}
          onDiscard={() => setNote("تم التجاهل.")}
        />
        <p role="status" className="text-sm text-muted-foreground">
          {note}
        </p>
      </CardContent>
    </Card>
  );
}
