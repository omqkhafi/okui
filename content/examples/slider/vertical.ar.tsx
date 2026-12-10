import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";

// A vertical slider is as tall as you make it, `h-48` by default. The bottom is the minimum and
// ArrowUp increases the value.
export default function SliderVerticalExample() {
  return (
    <div className="flex items-start gap-8">
      {[
        { label: "الجهير", value: 50 },
        { label: "الحاد", value: 25 },
        { label: "الوسط", value: 75 },
      ].map(({ label, value }) => (
        <Field key={label} className="items-center">
          <Slider orientation="vertical" defaultValue={value} aria-label={label} />
          <FieldLabel>{label}</FieldLabel>
        </Field>
      ))}
    </div>
  );
}
