import { Field, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// disabled can't be focused or moved and isn't submitted. readOnly stays focusable and submitted,
// but a drag, a key or a screen reader adjustment leaves its value alone.
export default function SliderStatesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Field disabled>
        <FieldLabel>السطوع</FieldLabel>
        <Slider defaultValue={50} showValue disabled />
        <FieldDescription>تديره مؤسستك.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>التخزين</FieldLabel>
        <Slider name="storage" defaultValue={50} showValue readOnly />
        <FieldDescription>تحدده خطتك.</FieldDescription>
      </Field>
    </div>
  );
}
