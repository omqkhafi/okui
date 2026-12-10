import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `size` on the group sets every item; an item may set its own.
export default function RadioGroupSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      {(["sm", "default", "lg"] as const).map((size, index) => (
        <RadioGroup
          onValueChange={outcome} // @outcome
          key={size}
          aria-label={["Small", "Default", "Large"][index]}
          size={size}
          defaultValue="a"
          className="flex gap-6"
        >
          <Label>
            <RadioGroupItem value="a" />
            {["Small", "Default", "Large"][index]} 1
          </Label>
          <Label>
            <RadioGroupItem value="b" />
            {["Small", "Default", "Large"][index]} 2
          </Label>
        </RadioGroup>
      ))}
    </div>
  );
}
