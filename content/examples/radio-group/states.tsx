import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Label } from "@/components/okui/label";

export default function RadioGroupStatesExample() {
  return (
    <div className="flex flex-col gap-4">
      <RadioGroup aria-label="Default" defaultValue="a" className="flex gap-6">
        <Label>
          <RadioGroupItem value="a" />
          Chosen
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          Other
        </Label>
      </RadioGroup>
      <RadioGroup aria-label="Disabled" defaultValue="a" disabled className="flex gap-6">
        <Label>
          <RadioGroupItem value="a" />
          Disabled
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          Other
        </Label>
      </RadioGroup>
      <RadioGroup aria-label="Read only" defaultValue="a" readOnly className="flex gap-6">
        <Label>
          <RadioGroupItem value="a" />
          Read only
        </Label>
        <Label>
          <RadioGroupItem value="b" />
          Other
        </Label>
      </RadioGroup>
      <RadioGroup aria-label="Invalid" aria-invalid className="flex gap-6">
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
