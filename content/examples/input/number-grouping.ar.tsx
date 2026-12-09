import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberGroupingExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="الرقم" defaultValue={1234567} />
    </div>
  );
}
