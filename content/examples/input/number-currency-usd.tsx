import { NumberInput } from "@/components/okui/number-input";

export default function InputNumberCurrencyUsdExample() {
  return (
    <div className="w-full max-w-xs">
      <NumberInput
        fullWidth
        aria-label="Price"
        format="currency"
        currency="USD"
        defaultValue={1250}
      />
    </div>
  );
}
