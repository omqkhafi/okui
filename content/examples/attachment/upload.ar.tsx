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

// `status` و`progress`. والملف الفاشل يحتفظ بزر إزالته، ويقول لماذا فشل.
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
        <CardTitle>الرفع</CardTitle>
        <CardDescription>تقدّم، ودوّارة حين لا يُعرف، وفشل يقول لماذا.</CardDescription>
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
            error="حجم الملف أكبر من 10 ميغابايت"
            onRemove={() => {}}
          />
          <Attachment name="مسودة.docx" size={18000} onRemove={() => {}} />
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
          ابدأ من جديد
        </Button>
      </CardFooter>
    </Card>
  );
}
