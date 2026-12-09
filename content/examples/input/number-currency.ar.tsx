import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberCurrencyExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        fullWidth
        aria-label="السعر"
        format="currency"
        currency="SAR"
        defaultValue={1250}
      />
    </div>
  );
}
