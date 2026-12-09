import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberNoClampExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        fullWidth
        aria-label="التقييم"
        placeholder="1 – 10"
        min={1}
        max={10}
        clamp={false}
      />
    </div>
  );
}
