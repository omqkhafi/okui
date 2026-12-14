"use client";

import { useState } from "react";

import { Button } from "@/components/okui/button";
import { RichTextEditor, type RichTextValue } from "@/components/okui/rich-text-editor";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

const START =
  '<h2>مرحبًا</h2><p>هذا نص <strong>غامق</strong> و<em>مائل</em> و<a href="https://example.com">رابط</a>.</p><ul><li>الأول</li><li>الثاني</li></ul>';

type Format = "html" | "markdown" | "json";

// Every change reports the document in all three formats. Markdown is worked out only when read.
export default function RichTextEditorFormatsExample() {
  const [value, setValue] = useState<RichTextValue | null>(null);
  const [format, setFormat] = useState<Format>("markdown");
  const shown = value
    ? format === "json"
      ? JSON.stringify(value.json, null, 2)
      : value[format]
    : "عدّل المستند لترى قيمته.";
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <RichTextEditor aria-label="المستند" defaultValue={START} onValueChange={setValue} />
      <div className="flex items-center justify-between gap-2">
        <Segmented
          aria-label="الصيغة"
          value={format}
          onValueChange={(next) => setFormat(next as Format)}
        >
          <SegmentedItem value="markdown">Markdown</SegmentedItem>
          <SegmentedItem value="html">HTML</SegmentedItem>
          <SegmentedItem value="json">JSON</SegmentedItem>
        </Segmented>
        <Button
          variant="secondary"
          size="sm"
          disabled={!value}
          onClick={() => void navigator.clipboard.writeText(shown)}
        >
          نسخ
        </Button>
      </div>
      <pre
        dir="ltr"
        className="max-h-48 overflow-auto rounded-(--ok-radius-control) bg-foreground/8 p-3 text-start text-xs"
      >
        {shown}
      </pre>
    </div>
  );
}
