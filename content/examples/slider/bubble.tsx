import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// The bubble shows the value above the thumb while it is hovered, focused or dragged, or all the
// time with bubble="always". It reads the slider's format.
export default function SliderBubbleExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-10 pt-6">
      <Field>
        <FieldLabel>Brightness</FieldLabel>
        <Slider defaultValue={60} bubble format={{ style: "unit", unit: "percent" }} />
      </Field>
      <Field>
        <FieldLabel>Budget</FieldLabel>
        <Slider defaultValue={[20, 70]} bubble="always" />
      </Field>
    </div>
  );
}
