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
        غير محددة
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 2")} // @outcome
          defaultChecked
        />
        محددة
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 3")} // @outcome
          defaultChecked="indeterminate"
        />
        غير محسومة
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 4")} // @outcome
          disabled
        />
        معطّلة
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 5")} // @outcome
          readOnly
          defaultChecked
        />
        للقراءة فقط
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 6")} // @outcome
          aria-invalid
        />
        غير صالحة
      </Label>
      <Label>
        <Checkbox
          onCheckedChange={(value) => outcome(value, "checkbox 7")} // @outcome
          required
        />
        مطلوبة
      </Label>
    </div>
  );
}
