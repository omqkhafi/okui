import { Field, FieldLabel } from "@/components/okui/field";
import { Slider } from "@/components/okui/slider";
import { useOutcome } from "@/docs/outcome"; // @outcome

// onValueChange runs on every step of a drag. onValueCommit runs once, when the interaction ends:
// the pointer lifts or the key comes up. Save there.
export default function SliderCommitExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-80 max-w-full">
      <Field>
        <FieldLabel>Brightness</FieldLabel>
        <Slider
          defaultValue={50}
          showValue
          onValueCommit={(value) => outcome(value, "Saved")} // @outcome
        />
      </Field>
    </div>
  );
}
