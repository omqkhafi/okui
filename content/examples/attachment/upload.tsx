"use client";

import { useEffect, useState } from "react";

import { Attachment, Attachments } from "@/components/okui/attachment";
import { Button } from "@/components/okui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/okui/card";

// `status` and `progress`. A failed file keeps its remove button, and says why it failed.
export default function AttachmentUploadExample() {
  const [progress, setProgress] = useState(0);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setProgress((value) => Math.min(100, value + 4)), 150);
    return () => clearInterval(timer);
  }, [round]);

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Uploads</CardTitle>
        <CardDescription>
          Progress, a spinner when it is not known, and a failure that says why.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Attachments>
          <Attachment
            name="design.fig"
            size={5400000}
            status={progress < 100 ? "uploading" : "ready"}
            progress={progress}
            onRemove={() => {}}
          />
          <Attachment
            name="clip.mp4"
            type="video/mp4"
            size={31000000}
            status="uploading"
            onRemove={() => {}}
          />
          <Attachment
            name="video-recording.mov"
            size={412000000}
            status="error"
            error="The file is larger than 10 MB"
            onRemove={() => {}}
          />
          <Attachment name="draft.docx" size={18000} onRemove={() => {}} />
        </Attachments>
      </CardContent>
      <CardFooter>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setProgress(0);
            setRound((value) => value + 1);
          }}
        >
          Start over
        </Button>
      </CardFooter>
    </Card>
  );
}
