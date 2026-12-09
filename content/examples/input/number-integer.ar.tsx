import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberIntegerExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput fullWidth aria-label="المقاعد" placeholder="0" integer />
    </div>
  );
}
