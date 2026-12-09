import { NumberInput } from "@/components/okui/number-input";

export default function InputTypeNumberExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="Quantity" placeholder="1" />
    </div>
  );
}
