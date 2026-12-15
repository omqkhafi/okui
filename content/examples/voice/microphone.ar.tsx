"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Voice } from "@/components/okui/voice";

// لا تفتح ميكروفونًا: أنت تفتحه وتعطيها `AnalyserNode`. وأوقف المسارات حين تنتهي.
export default function VoiceMicrophoneExample() {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [denied, setDenied] = useState(false);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  const start = async () => {
    setDenied(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const context = new AudioContext();
      const node = context.createAnalyser();
      node.fftSize = 512;
      context.createMediaStreamSource(stream).connect(node);
      stopRef.current = () => {
        stream.getTracks().forEach((track) => track.stop());
        void context.close();
      };
      setAnalyser(node);
    } catch {
      setDenied(true);
    }
  };
  const stop = () => {
    stopRef.current();
    stopRef.current = () => {};
    setAnalyser(null);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>من الميكروفون</CardTitle>
        <CardDescription>مرّر محلِّلًا تملكه فتتبع الصورة صوتك. ولا يغادر شيء جهازك.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6 py-6">
        <Voice
          type="ring"
          size="lg"
          analyser={analyser}
          active={analyser !== null}
          state={analyser ? "listening" : "idle"}
        />
        <Button
          variant="secondary"
          size="sm"
          agentConfirm={false}
          onClick={analyser ? stop : start}
        >
          {analyser ? "إيقاف" : "استعمل الميكروفون"}
        </Button>
        {denied ? (
          <p role="alert" className="text-sm text-destructive">
            الميكروفون غير متاح.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
