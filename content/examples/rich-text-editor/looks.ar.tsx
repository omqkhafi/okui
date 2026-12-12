import { RichTextEditor } from "@/components/okui/rich-text-editor";

const SIZES = ["sm", "default", "lg"] as const;
const LOOKS = { outline: "حد", soft: "خفيف", bare: "مجرد" } as const;
const NAMES = { sm: "صغير", default: "افتراضي", lg: "كبير" } as const;

export default function RichTextEditorLooksExample() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      {(["outline", "soft", "bare"] as const).map((variant) => (
        <RichTextEditor
          key={variant}
          aria-label={LOOKS[variant]}
          variant={variant}
          focusRing
          toolbar={["bold", "italic", "|", "link"]}
          minHeight={72}
          defaultValue={`<p>الشكل <strong>${LOOKS[variant]}</strong>.</p>`}
        />
      ))}
      {SIZES.map((size) => (
        <RichTextEditor
          key={size}
          aria-label={NAMES[size]}
          size={size}
          toolbar={["bold", "italic"]}
          minHeight={56}
          defaultValue={`<p>الحجم ${NAMES[size]}.</p>`}
        />
      ))}
    </div>
  );
}
