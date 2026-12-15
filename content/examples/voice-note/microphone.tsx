"use client";

import { useEffect, useRef, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { VoiceNote } from "@/components/okui/voice-note";

// You open the microphone and the recorder; the bar only draws the level of the analyser you give it and tells you when to stop.
export default function VoiceNoteMicrophoneExample() {
  const [recording, setRecording] = useState(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [clip, setClip] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const session = useRef<{ stop: () => void; chunks: Blob[]; keep: boolean } | null>(null);

  useEffect(
    () => () => {
      session.current?.stop();
    },
    [],
  );
  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip);
    },
    [clip],
  );

  const start = async () => {
    setDenied(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const context = new AudioContext();
      const node = context.createAnalyser();
      node.fftSize = 512;
      context.createMediaStreamSource(stream).connect(node);
      const recorder = new MediaRecorder(stream);
      const current = {
        chunks: [] as Blob[],
        keep: false,
        stop: () => {
          if (recorder.state !== "inactive") recorder.stop();
          stream.getTracks().forEach((track) => track.stop());
          void context.close();
        },
      };
      recorder.ondataavailable = (event) => current.chunks.push(event.data);
      recorder.onstop = () => {
        if (current.keep)
          setClip(URL.createObjectURL(new Blob(current.chunks, { type: recorder.mimeType })));
      };
      recorder.start();
      session.current = current;
      setAnalyser(node);
      setClip(null);
      setRecording(true);
    } catch {
      setDenied(true);
    }
  };
  const end = (keep: boolean) => {
    if (session.current) session.current.keep = keep;
    session.current?.stop();
    session.current = null;
    setAnalyser(null);
    setRecording(false);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>A real recording</CardTitle>
        <CardDescription>
          Your microphone, recorded in your browser and played back here. Nothing leaves your
          device.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <VoiceNote
          numerals="latin"
          recording={recording}
          onRecordingChange={(next) => {
            if (next) void start();
          }}
          analyser={analyser}
          onSend={() => end(true)}
          onDiscard={() => end(false)}
        />
        {clip ? (
          <audio controls src={clip} aria-label="Your voice message" className="w-full" />
        ) : null}
        {denied ? (
          <p role="alert" className="text-sm text-destructive">
            The microphone is not available.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
