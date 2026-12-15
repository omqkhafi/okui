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

// الصوت هنا `MotionValue` تحدّثها الصفحة كل إطار، فتتبعه الصورة دون أن تُرسم الصفحة من جديد.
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
        <CardTitle>ساحة التجربة</CardTitle>
        <CardDescription>اختر شكلًا وحالة. والصوت مصطنع، كمن يقول كلمات.</CardDescription>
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
            {playing ? "إيقاف" : "تشغيل"}
          </Button>
        </div>
        <div className="flex flex-col gap-4 text-sm text-muted-foreground">
          <div className="flex flex-col gap-2">
            الشكل
            <Segmented
              aria-label="الشكل"
              value={type}
              onValueChange={(value) => setType(value ?? "orb")}
            >
              <SegmentedItem value="orb">كرة</SegmentedItem>
              <SegmentedItem value="ring">حلقة</SegmentedItem>
              <SegmentedItem value="mono">أحادية</SegmentedItem>
            </Segmented>
          </div>
          <div className="flex flex-col gap-2">
            الحالة
            <Segmented
              aria-label="الحالة"
              value={state}
              onValueChange={(value) => setState(value ?? "idle")}
            >
              <SegmentedItem value="idle">انتظار</SegmentedItem>
              <SegmentedItem value="listening">استماع</SegmentedItem>
              <SegmentedItem value="speaking">حديث</SegmentedItem>
              <SegmentedItem value="processing">تفكير</SegmentedItem>
            </Segmented>
          </div>
          <div className="flex flex-col gap-2">
            المزاج
            <Segmented
              aria-label="المزاج"
              value={mood}
              onValueChange={(value) => setMood(value ?? "off")}
            >
              <SegmentedItem value="off">بلا</SegmentedItem>
              <SegmentedItem value="positive">إيجابي</SegmentedItem>
              <SegmentedItem value="negative">سلبي</SegmentedItem>
            </Segmented>
          </div>
          <div className="flex flex-col gap-2">
            الميل
            <Segmented
              aria-label="الميل"
              value={lean}
              onValueChange={(value) => setLean(value ?? "off")}
            >
              <SegmentedItem value="off">بلا</SegmentedItem>
              <SegmentedItem value="left">يسار</SegmentedItem>
              <SegmentedItem value="right">يمين</SegmentedItem>
            </Segmented>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
