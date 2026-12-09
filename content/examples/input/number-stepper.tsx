import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberStepperExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="Quantity" stepper defaultValue={1} min={0} max={10} />
    </div>
  );
}
