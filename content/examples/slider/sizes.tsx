import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

export default function SliderSizesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Field key={size}>
          <FieldLabel>{size}</FieldLabel>
          <Slider size={size} defaultValue={40} />
        </Field>
      ))}
    </div>
  );
}
