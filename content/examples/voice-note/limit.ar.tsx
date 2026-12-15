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

// يقول `reason` لماذا أُرسلت: `send` للزر، و`limit` للساعة.
export default function VoiceNoteLimitExample() {
  const [note, setNote] = useState("لا رسالة بعد.");
  const level = useMotionValue(0);
  useAnimationFrame((time) => {
    level.set(voiceAt(time / 1000));
  });
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>مع حدّ أقصى</CardTitle>
        <CardDescription>
          `maxDuration` ينهي التسجيل ويرسله. وهذا يتوقف عند خمس ثوانٍ.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <VoiceNote
          numerals="arabic"
          level={level}
          maxDuration={5}
          onSend={(details) =>
            setNote(
              details.reason === "limit"
                ? `أنهاها الحد وأُرسلت بعد ${details.duration} ثانية.`
                : `أُرسلت رسالة صوتية مدتها ${details.duration} ثانية.`,
            )
          }
          onDiscard={() => setNote("تم التجاهل.")}
        />
        <p role="status" className="text-sm text-muted-foreground">
          {note}
        </p>
      </CardContent>
    </Card>
  );
}
