import { Card, CardContent, cardTargetClass } from "@/components/okui/card";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

const plans = [
  { value: "free", title: "Free", text: "For trying it out." },
  { value: "pro", title: "Pro", text: "For one person." },
  { value: "team", title: "Team", text: "For a group." },
];

// One choice out of a few, as cards. Each card follows its own radio, and the arrow keys move
// between them: the group is the one tab stop.
export default function RadioBasicExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Radio
      onValueChange={outcome} // @outcome
      aria-label="Plan"
      defaultValue="pro"
      className="w-full max-w-xl sm:grid-cols-3"
    >
      {plans.map((plan) => (
        <Card key={plan.value} interactive selected="auto" size="sm">
          <CardContent>
            <Field orientation="horizontal">
              <RadioItem
                value={plan.value}
                className={`${cardTargetClass} static active:transform-none!`}
              />
              <FieldContent className="gap-0">
                <FieldLabel>{plan.title}</FieldLabel>
                <FieldDescription>{plan.text}</FieldDescription>
              </FieldContent>
            </Field>
          </CardContent>
        </Card>
      ))}
    </Radio>
  );
}
