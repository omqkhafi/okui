"use client";

import { useState } from "react";

import { AttachmentFile, Attachments } from "@/components/okui/attachment";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/okui/card";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";

// الملف الملصوق أو المُسقَط يذهب إلى `onFiles`. ومع `allowEmpty` يمكن أن تكون الرسالة مرفقات فقط.
export default function PromptInputFilesExample() {
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState("");

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>الملفات</CardTitle>
        <CardDescription>الصق صورة أو أسقط ملفات على الحقل.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput
          allowEmpty={files.length > 0}
          onFiles={(added) => setFiles((all) => [...all, ...added])}
          onSubmit={(text) => {
            setNote(
              `أُرسل مع {n} ملفات`.replace("{n}", String(files.length)) + (text ? `: ${text}` : ""),
            );
            setFiles([]);
          }}
        >
          {files.length > 0 ? (
            <PromptInputHeader>
              <Attachments variant="inline">
                {files.map((file, index) => (
                  <AttachmentFile
                    key={`${file.name}-${index}`}
                    file={file}
                    onRemove={() => setFiles((all) => all.filter((_, at) => at !== index))}
                  />
                ))}
              </Attachments>
            </PromptInputHeader>
          ) : null}
          <PromptInputTextarea placeholder="اكتب رسالة، أو أرسل ملفات فقط" />
          <PromptInputFooter>
            <span className="text-xs text-muted-foreground">
              {files.length === 0 ? "لا ملفات بعد" : files.length}
            </span>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {note}
        </p>
      </CardContent>
    </Card>
  );
}
