"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/okui/button";
import { RichTextEditor, type RichTextEditorHandle } from "@/components/okui/rich-text-editor";

const SAMPLE = "<h2>مسودة</h2><p>عدّل هذا النص، ثم تراجع عنه من الأزرار.</p>";

// `onHistoryChange` says when undo and redo become available, and the ref runs them, so a page can
// draw its own buttons next to an editor that has no toolbar.
export default function RichTextEditorHistoryExample() {
  const editor = useRef<RichTextEditorHandle>(null);
  const [history, setHistory] = useState({ canUndo: false, canRedo: false });
  const [words, setWords] = useState<number | null>(null);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={!history.canUndo}
          onClick={() => editor.current?.undo()}
        >
          تراجع
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!history.canRedo}
          onClick={() => editor.current?.redo()}
        >
          إعادة
        </Button>
        <Button variant="secondary" size="sm" onClick={() => editor.current?.setHTML(SAMPLE)}>
          إعادة ضبط
        </Button>
        {words === null ? null : (
          <span className="ms-auto text-sm text-muted-foreground">{words} كلمة</span>
        )}
      </div>
      <RichTextEditor
        ref={editor}
        aria-label="المسودة"
        toolbar={false}
        floatingToolbar
        defaultValue={SAMPLE}
        onHistoryChange={setHistory}
        onValueChange={(value) => setWords(value.words)}
        minHeight={140}
      />
    </div>
  );
}
