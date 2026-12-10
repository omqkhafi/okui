import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// An array is a range: one thumb for each number, named "Minimum" and "Maximum" unless you say.
export default function SliderRangeExample() {
  return (
    <div className="w-80 max-w-full">
      <Field>
        <FieldLabel>Price</FieldLabel>
        <Slider
          defaultValue={[25, 75]}
          step={5}
          showValue
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
          thumbLabels={["Minimum price", "Maximum price"]}
        />
      </Field>
    </div>
  );
}
