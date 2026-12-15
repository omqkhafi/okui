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

// A pasted or dropped file goes to `onFiles`. With `allowEmpty` a message can be only attachments.
export default function PromptInputFilesExample() {
  const [files, setFiles] = useState<File[]>([]);
  const [note, setNote] = useState("");

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Files</CardTitle>
        <CardDescription>Paste an image or drop files on the field.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <PromptInput
          allowEmpty={files.length > 0}
          onFiles={(added) => setFiles((all) => [...all, ...added])}
          onSubmit={(text) => {
            setNote(
              `Sent with {n} files`.replace("{n}", String(files.length)) +
                (text ? `: ${text}` : ""),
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
          <PromptInputTextarea placeholder="Write a message, or just send files" />
          <PromptInputFooter>
            <span className="text-xs text-muted-foreground">
              {files.length === 0 ? "No files yet" : files.length}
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
