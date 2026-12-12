import { RichTextEditor } from "@/components/okui/rich-text-editor";

// A comment box: only the inline marks, links and lists. `features` decides what a document may
// contain, so a heading or an image pasted in becomes plain text; `toolbar` decides the controls
// and their order, with "|" for a separator.
export default function RichTextEditorToolbarExample() {
  return (
    <RichTextEditor
      aria-label="Comment"
      className="max-w-xl"
      placeholder="Add a comment"
      size="sm"
      minHeight={96}
      features={[
        "bold",
        "italic",
        "strike",
        "code",
        "link",
        "bulletList",
        "orderedList",
        "history",
      ]}
      toolbar={[
        "bold",
        "italic",
        "strike",
        "code",
        "|",
        "link",
        "|",
        "bulletList",
        "orderedList",
        "|",
        "undo",
        "redo",
      ]}
    />
  );
}
