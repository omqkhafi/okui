"use client";

import { useEffect, useRef, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import { Icon } from "@/components/okui/icon";
import {
  PromptInput,
  PromptInputAction,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputStatus,
} from "@/components/okui/prompt-input";
import { AttachmentIcon } from "@/lib/okui/icons/attachment";

// يرسل Enter ويكتب Shift+Enter سطرًا (وعلى شاشة اللمس يكتب Enter سطرًا ويرسل الزر). وما دام الردّ في الطريق يبقى الحقل قابلًا للكتابة، ويوقفه الزر نفسه.
export default function PromptInputOverviewExample() {
  const [status, setStatus] = useState<PromptInputStatus>("ready");
  const [sent, setSent] = useState("");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function send(text: string) {
    setSent(text);
    setStatus("submitted");
    timers.current = [
      setTimeout(() => setStatus("streaming"), 900),
      setTimeout(() => setStatus("ready"), 4500),
    ];
  }
  function stop() {
    timers.current.forEach(clearTimeout);
    setStatus("ready");
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>اسأل</CardTitle>
        <CardDescription>أرسل رسالة، ثم أوقف الردّ.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput status={status} onSubmit={send} onStop={stop}>
          <PromptInputTextarea placeholder="اسأل ما شئت" />
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputAction label="إرفاق ملف">
                <Icon icon={AttachmentIcon} />
              </PromptInputAction>
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {sent ? `أرسلتَ: ${sent}` : "لم يُرسل شيء بعد"}
        </p>
      </CardContent>
    </Card>
  );
}
