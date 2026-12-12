import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// By default a thumb stays inside the rail: at the minimum its start edge meets the start of the
// rail. thumbAlignment="center" centers it on its value, so at the ends half of it hangs past.
export default function SliderAlignmentExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Field>
        <FieldLabel>edge (الافتراضي)</FieldLabel>
        <Slider defaultValue={0} />
      </Field>
      <Field>
        <FieldLabel>center</FieldLabel>
        <Slider defaultValue={0} thumbAlignment="center" />
      </Field>
    </div>
  );
}
