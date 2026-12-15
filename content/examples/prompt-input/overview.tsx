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

// Enter sends and Shift+Enter makes a line (on a touch screen Enter makes a line and the button sends). While the reply is on its way the field stays writable, and the same button stops it.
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
        <CardTitle>Ask</CardTitle>
        <CardDescription>Send a message, then stop the reply.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput status={status} onSubmit={send} onStop={stop}>
          <PromptInputTextarea placeholder="Ask anything" />
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputAction label="Attach a file">
                <Icon icon={AttachmentIcon} />
              </PromptInputAction>
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {sent ? `You sent: ${sent}` : "Nothing sent yet"}
        </p>
      </CardContent>
    </Card>
  );
}
