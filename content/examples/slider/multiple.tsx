import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// Any number of thumbs works the same way. They never pass each other, and a press on the rail
// moves the nearest one.
export default function SliderMultipleExample() {
  return (
    <div className="w-80 max-w-full">
      <Field>
        <FieldLabel>Alert thresholds</FieldLabel>
        <Slider
          defaultValue={[10, 20, 70]}
          step={10}
          showValue
          format={{ style: "unit", unit: "percent" }}
          thumbLabels={["Low", "Medium", "High"]}
        />
      </Field>
    </div>
  );
}
