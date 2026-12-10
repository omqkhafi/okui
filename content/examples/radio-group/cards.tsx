import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { RadioGroup, RadioGroupItem } from "@/components/okui/radio-group";
import { useOutcome } from "@/docs/outcome"; // @outcome

const plans = [
  { value: "free", title: "Free", text: "For trying it out." },
  { value: "pro", title: "Pro", text: "For one person." },
  { value: "team", title: "Team", text: "For a group." },
];

// The Field is the card. The label stretches over it, so the whole card is the target, and the
// card takes its border from the radio inside it through `has-data-checked`.
export default function RadioGroupCardsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <RadioGroup
      onValueChange={outcome} // @outcome
      aria-label="Plan"
      defaultValue="pro"
      className="w-full max-w-xl sm:grid-cols-3"
    >
      {plans.map((plan) => (
        <Field
          key={plan.value}
          orientation="horizontal"
          className="relative rounded-xl border border-border p-4 has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:ring-1 has-data-checked:ring-primary"
        >
          <RadioGroupItem value={plan.value} />
          <FieldContent>
            <FieldLabel className="after:absolute after:inset-0">{plan.title}</FieldLabel>
            <FieldDescription>{plan.text}</FieldDescription>
          </FieldContent>
        </Field>
      ))}
    </RadioGroup>
  );
}
