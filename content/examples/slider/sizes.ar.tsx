import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

const SIZES = [
  { size: "sm", label: "صغير" },
  { size: "default", label: "افتراضي" },
  { size: "lg", label: "كبير" },
] as const;

export default function SliderSizesExample() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      {SIZES.map(({ size, label }) => (
        <Field key={size}>
          <FieldLabel>{label}</FieldLabel>
          <Slider size={size} defaultValue={40} />
        </Field>
      ))}
    </div>
  );
}
