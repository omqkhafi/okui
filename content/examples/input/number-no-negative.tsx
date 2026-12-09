import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberNoNegativeExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="Age" placeholder="0" allowNegative={false} />
    </div>
  );
}
