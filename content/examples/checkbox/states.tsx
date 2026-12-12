import { Checkbox } from "@/components/okui/checkbox";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function CheckboxStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox")} // @outcome
        />
        Unchecked
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 2")} // @outcome
          defaultChecked
        />
        Checked
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 3")} // @outcome
          defaultChecked="indeterminate"
        />
        Indeterminate
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 4")} // @outcome
          disabled
        />
        Disabled
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 5")} // @outcome
          readOnly
          defaultChecked
        />
        Read only
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 6")} // @outcome
          aria-invalid
        />
        Invalid
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 7")} // @outcome
          required
        />
        Required
      </Label>
    </div>
  );
}
