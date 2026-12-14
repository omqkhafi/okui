import { ConfirmButton, type ConfirmButtonSize } from "@/components/okui/confirm-button";

const SIZES: ConfirmButtonSize[] = ["xs", "sm", "default", "lg", "xl", "2xl"];

// Every face of a size keeps the height of its button, so the control never changes height.
export default function ConfirmButtonSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {SIZES.map((size) => (
        <div key={size} className="flex items-center gap-3">
          <code dir="ltr" className="w-16 text-xs text-muted-foreground">
            {size}
          </code>
          <ConfirmButton
            size={size}
            variant="secondary"
            label="Discard draft"
            prompt="Discard this draft?"
          />
        </div>
      ))}
    </div>
  );
}
