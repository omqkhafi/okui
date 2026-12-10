import { InlineEdit } from "@/components/okui/inline-edit";
import { NumberInput } from "@/components/okui/number-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InlineEditCustomExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <InlineEdit
      label="عدد المقاعد"
      defaultValue="5"
      onValueChange={outcome} // @outcome
      renderEditor={({ value, setValue, commit, props }) => (
        <NumberInput
          {...props}
          stepper
          fullWidth
          min={1}
          max={50}
          value={value === "" ? null : Number(value)}
          onValueChange={(next) => setValue(next === null ? "" : String(next))}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit();
          }}
        />
      )}
    />
  );
}
