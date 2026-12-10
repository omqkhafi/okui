"use client";

import { RichTextEditor } from "@/components/okui/rich-text-editor";

// Images and tables are not on by default: they are asked for in `features`. A picture is an
// address or, with `onUpload`, a file that is dropped, pasted or chosen. The editor never embeds a
// file as data: what `onUpload` returns is the only thing that goes in the document.
async function upload(file: File): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return `https://picsum.photos/seed/${encodeURIComponent(file.name)}/640/320`;
}

export default function RichTextEditorMediaExample() {
  return (
    <RichTextEditor
      aria-label="Article"
      className="max-w-2xl"
      features={[
        "bold",
        "italic",
        "link",
        "heading",
        "bulletList",
        "orderedList",
        "history",
        "image",
        "table",
      ]}
      onUpload={upload}
      defaultValue="<p>Use the table menu to insert a table, or the picture button to add an image.</p>"
    />
  );
}
