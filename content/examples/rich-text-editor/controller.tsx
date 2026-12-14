"use client";

import { useRef } from "react";

import { Button } from "@/components/okui/button";
import { RichTextEditor, type RichTextEditorHandle } from "@/components/okui/rich-text-editor";

// The ref runs any tool, reads the value and puts text in, so a page can have buttons of its own.
export default function RichTextEditorControllerExample() {
  const editor = useRef<RichTextEditorHandle>(null);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <RichTextEditor ref={editor} aria-label="Draft" minHeight={96} />
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => editor.current?.run("block", "heading2")}
        >
          Heading
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => editor.current?.insertText("Signed, the team. ")}
        >
          Add signature
        </Button>
        <Button variant="secondary" size="sm" onClick={() => editor.current?.clear()}>
          Clear
        </Button>
      </div>
    </div>
  );
}
