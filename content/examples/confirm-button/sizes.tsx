import { ConfirmButton, type ConfirmButtonSize } from "@/components/okui/confirm-button";

const SIZES: ConfirmButtonSize[] = ["xs", "sm", "default", "lg", "xl", "2xl"];

// Every face of a size keeps the height of its button, so the control never changes height.
export default function ConfirmButtonSizesExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      {SIZES.map((size) => (
        <ConfirmButton
          key={size}
          size={size}
          variant="secondary"
          label="Discard draft"
          prompt="Discard this draft?"
        />
      ))}
    </div>
  );
}
