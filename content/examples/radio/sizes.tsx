import { Radio, RadioItem } from "@/components/okui/radio";
import { Label } from "@/components/okui/label";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `size` on the group sets every item; an item may set its own.
export default function RadioSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col gap-4">
      {(["sm", "default", "lg"] as const).map((size, index) => (
        <Radio
          onValueChange={outcome} // @outcome
          key={size}
          aria-label={["Small", "Default", "Large"][index]}
          size={size}
          defaultValue="a"
          className="flex gap-6"
        >
          <Label>
            <RadioItem value="a" />
            {["Small", "Default", "Large"][index]} 1
          </Label>
          <Label>
            <RadioItem value="b" />
            {["Small", "Default", "Large"][index]} 2
          </Label>
        </Radio>
      ))}
    </div>
  );
}
