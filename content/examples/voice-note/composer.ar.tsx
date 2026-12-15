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

// أخفِ الحقل بـ`recording` وهو يسجّل: فالشريط بعرض حاويته.
export default function VoiceNoteComposerExample() {
  const [recording, setRecording] = useState(false);
  const level = useMotionValue(0);
  useAnimationFrame((time) => {
    level.set(voiceAt(time / 1000));
  });
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>في حقل الكتابة</CardTitle>
        <CardDescription>يحلّ الشريط محل الحقل وهو يسجّل، ويعود الحقل بعد ذلك.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2">
          {recording ? null : <Input aria-label="رسالة" placeholder="رسالة" className="flex-1" />}
          <VoiceNote
            numerals="arabic"
            recording={recording}
            onRecordingChange={setRecording}
            level={level}
          />
        </div>
      </CardContent>
    </Card>
  );
}
