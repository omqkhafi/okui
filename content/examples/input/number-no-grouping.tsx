import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberNoGroupingExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="Number" grouping={false} defaultValue={1234567} />
    </div>
  );
}
