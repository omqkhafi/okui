import { Radio, RadioItem } from "@/components/okui/radio";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function RadioStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      <Radio
        onValueChange={(value) => outcome(value, "Default")} // @outcome
        aria-label="Default"
        defaultValue="a"
        className="flex gap-6"
      >
        <Label>
          <RadioItem value="a" />
          Chosen
        </Label>
        <Label>
          <RadioItem value="b" />
          Other
        </Label>
      </Radio>
      <Radio
        onValueChange={(value) => outcome(value, "Disabled")} // @outcome
        aria-label="Disabled"
        defaultValue="a"
        disabled
        className="flex gap-6"
      >
        <Label>
          <RadioItem value="a" />
          Disabled
        </Label>
        <Label>
          <RadioItem value="b" />
          Other
        </Label>
      </Radio>
      <Radio
        onValueChange={(value) => outcome(value, "Read only")} // @outcome
        aria-label="Read only"
        defaultValue="a"
        readOnly
        className="flex gap-6"
      >
        <Label>
          <RadioItem value="a" />
          Read only
        </Label>
        <Label>
          <RadioItem value="b" />
          Other
        </Label>
      </Radio>
      <Radio
        onValueChange={(value) => outcome(value, "Invalid")} // @outcome
        aria-label="Invalid"
        aria-invalid
        className="flex gap-6"
      >
        <Label>
          <RadioItem value="a" />
          Invalid
        </Label>
        <Label>
          <RadioItem value="b" />
          Other
        </Label>
      </Radio>
    </div>
  );
}
