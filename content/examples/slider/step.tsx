import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// min and max set the bounds, and step how far one step moves, counted from min. A decimal step
// reaches 0.3 cleanly.
export default function SliderStepExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Field>
        <FieldLabel>Minimum rating</FieldLabel>
        <Slider defaultValue={3} min={1} max={5} showValue />
      </Field>
      <Field>
        <FieldLabel>Opacity</FieldLabel>
        <Slider
          defaultValue={0.5}
          min={0}
          max={1}
          step={0.05}
          showValue
          format={{ style: "percent" }}
        />
      </Field>
    </div>
  );
}
