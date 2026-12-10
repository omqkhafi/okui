import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// An arrow key moves one step. Page Up, Page Down and Shift with an arrow move by largeStep.
export default function SliderLargeStepExample() {
  return (
    <div className="w-80 max-w-full">
      <Field>
        <FieldLabel>التكبير</FieldLabel>
        <Slider
          defaultValue={100}
          min={25}
          max={400}
          largeStep={25}
          showValue
          format={{ style: "unit", unit: "percent" }}
        />
      </Field>
    </div>
  );
}
