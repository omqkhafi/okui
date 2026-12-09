import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberStepExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="المقدار" stepper step={0.5} defaultValue={1} min={0} />
    </div>
  );
}
