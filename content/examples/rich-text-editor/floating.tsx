import { RichTextEditor } from "@/components/okui/rich-text-editor";

const START = `## Release notes

Version 2.4 ships **Thursday**. Select any text to format it, or type \`/\` on an empty line for blocks.

## What changed

- Exports stream up to _one million_ rows
- Shared views keep their filters
- Comments on [dashboards](https://example.com/changelog)

> Keep the public note under 120 words.`;

// No fixed toolbar: a small one floats over the selected text, and `/` at the start of a line or
// after a space opens the menu of blocks. Both can be left on beside the fixed toolbar too.
export default function RichTextEditorFloatingExample() {
  return (
    <RichTextEditor
      aria-label="Release notes"
      className="max-w-2xl"
      format="markdown"
      defaultValue={START}
      toolbar={false}
      floatingToolbar
      minHeight={260}
    />
  );
}
