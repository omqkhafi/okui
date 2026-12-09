import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberUnitExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="Weight" unit="kg" decimals={1} defaultValue={72.5} />
    </div>
  );
}
