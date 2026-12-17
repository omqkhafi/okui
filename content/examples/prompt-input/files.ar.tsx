"use client";

import { useState } from "react";

import { AttachmentFile, Attachments } from "@/components/okui/attachment";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/okui/prompt-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// الملف الملصوق أو المُسقَط يذهب إلى `onFiles`. ومع `allowEmpty` يمكن أن تكون الرسالة مرفقات فقط.
export default function PromptInputFilesExample() {
  const outcome = useOutcome(); // @outcome
  const [files, setFiles] = useState<File[]>([]);

  return (
    <div className="flex flex-col gap-4 w-full max-w-lg">
      <p className="text-sm text-muted-foreground">الصق صورة أو أسقط ملفات على الحقل.</p>
      <div className="flex flex-col gap-3">
        <PromptInput
          allowEmpty={files.length > 0}
          onFiles={(added) => setFiles((all) => [...all, ...added])}
          onSubmit={(text) => {
            outcome({ text, files: files.length }); // @outcome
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
      </div>
    </div>
  );
}
