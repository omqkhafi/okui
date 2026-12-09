import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberPercentExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        fullWidth
        aria-label="Discount"
        format="percent"
        min={0}
        max={100}
        defaultValue={15}
      />
    </div>
  );
}
