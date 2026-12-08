import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { Label } from "@/components/okui/label";

// `size` on the group sets every item; an item may set its own.
export default function RadioGroupSizesExample() {
  return (
    <div className="flex flex-col gap-4">
      {(["sm", "default", "lg"] as const).map((size, index) => (
        <RadioGroup
          key={size}
          aria-label={["صغير", "افتراضي", "كبير"][index]}
          size={size}
          defaultValue="a"
          className="flex gap-6"
        >
          <Label>
            <RadioGroupItem value="a" />
            {["صغير", "افتراضي", "كبير"][index]} 1
          </Label>
          <Label>
            <RadioGroupItem value="b" />
            {["صغير", "افتراضي", "كبير"][index]} 2
          </Label>
        </RadioGroup>
      ))}
    </div>
  );
}
