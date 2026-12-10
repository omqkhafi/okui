import { ConfirmMorph, type ConfirmMorphSize } from "@/components/okui/confirm-morph";

const SIZES: ConfirmMorphSize[] = ["xs", "sm", "default", "lg", "xl", "2xl"];

// Every face of a size keeps the height of its button, so the control never changes height.
export default function ConfirmMorphSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {SIZES.map((size) => (
        <ConfirmMorph
          key={size}
          size={size}
          variant="outline"
          label="Discard draft"
          prompt="Discard this draft?"
        />
      ))}
    </div>
  );
}
