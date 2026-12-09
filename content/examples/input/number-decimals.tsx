import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberDecimalsExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="Weight" placeholder="0.00" decimals={2} />
    </div>
  );
}
