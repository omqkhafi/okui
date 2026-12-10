"use client";

import { useState } from "react";

import { RichTextEditor } from "@/components/okui/rich-text-editor";
import { Segmented, SegmentedItem } from "@/components/okui/segmented";

type Dir = "auto" | "ltr" | "rtl";

// With `dir="auto"` each block follows its first strong letter, so English, Arabic and a mix sit in
// one document, each the way it reads. The toolbar sets a direction on a block; a fixed `dir` on
// the editor makes every block read that way.
export default function RichTextEditorDirectionExample() {
  const [dir, setDir] = useState<Dir>("auto");
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <Segmented aria-label="Direction" value={dir} onValueChange={(next) => setDir(next as Dir)}>
        <SegmentedItem value="auto">Auto</SegmentedItem>
        <SegmentedItem value="ltr">LTR</SegmentedItem>
        <SegmentedItem value="rtl">RTL</SegmentedItem>
      </Segmented>
      <RichTextEditor
        aria-label="Mixed text"
        dir={dir}
        defaultValue="<p>An English paragraph.</p><p>فقرة عربية فيها كلمة English في الوسط.</p><ul><li>قائمة عربية</li><li>An English item</li></ul>"
      />
    </div>
  );
}
