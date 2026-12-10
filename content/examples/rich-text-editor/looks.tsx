import { RichTextEditor } from "@/components/okui/rich-text-editor";

const SIZES = ["sm", "default", "lg"] as const;

export default function RichTextEditorLooksExample() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      {(["outline", "soft", "bare"] as const).map((variant) => (
        <RichTextEditor
          key={variant}
          aria-label={variant}
          variant={variant}
          focusRing
          toolbar={["bold", "italic", "|", "link"]}
          minHeight={72}
          defaultValue={`<p>The <strong>${variant}</strong> look.</p>`}
        />
      ))}
      {SIZES.map((size) => (
        <RichTextEditor
          key={size}
          aria-label={size}
          size={size}
          toolbar={["bold", "italic"]}
          minHeight={56}
          defaultValue={`<p>Size ${size}.</p>`}
        />
      ))}
    </div>
  );
}
