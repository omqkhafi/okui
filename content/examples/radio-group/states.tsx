import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioGroupStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      <RadioGroup
        onValueChange={(value) => outcome(value, "Default")} // @outcome
        aria-label="Default"
        defaultValue="a"
        className="flex gap-6"
      >
        <Label>
          <RadioGroupItem value="a" />
          Chosen
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          Other
        </Label>
      </RadioGroup>
      <RadioGroup
        onValueChange={(value) => outcome(value, "Disabled")} // @outcome
        aria-label="Disabled"
        defaultValue="a"
        disabled
        className="flex gap-6"
      >
        <Label>
          <RadioGroupItem value="a" />
          Disabled
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          Other
        </Label>
      </RadioGroup>
      <RadioGroup
        onValueChange={(value) => outcome(value, "Read only")} // @outcome
        aria-label="Read only"
        defaultValue="a"
        readOnly
        className="flex gap-6"
      >
        <Label>
          <RadioGroupItem value="a" />
          Read only
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          Other
        </Label>
      </RadioGroup>
      <RadioGroup
        onValueChange={(value) => outcome(value, "Invalid")} // @outcome
        aria-label="Invalid"
        aria-invalid
        className="flex gap-6"
      >
        <Label>
          <RadioGroupItem value="a" />
          Invalid
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          Other
        </Label>
      </RadioGroup>
    </div>
  );
}
