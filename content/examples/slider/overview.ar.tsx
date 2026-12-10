import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SliderOverviewExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-80 max-w-full">
      <Field>
        <FieldLabel>مستوى الصوت</FieldLabel>
        <Slider
          defaultValue={50}
          showValue
          onValueChange={(value) => outcome(value, "مستوى الصوت")} // @outcome
        />
      </Field>
    </div>
  );
}
