import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { Radio, RadioItem } from "@/components/okui/radio";
import { useOutcome } from "@/docs/outcome"; // @outcome

const plans = [
  { value: "free", title: "Free", text: "For trying it out." },
  { value: "pro", title: "Pro", text: "For one person." },
  { value: "team", title: "Team", text: "For a group." },
];

// The Field is the card. The label stretches over it, so the whole card is the target. The dot says
// which one is chosen, and `has-data-checked` puts that card one step of the fill deeper.
export default function RadioCardsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Radio
      onValueChange={outcome} // @outcome
      aria-label="Plan"
      defaultValue="pro"
      className="w-full max-w-xl sm:grid-cols-3"
    >
      {plans.map((plan) => (
        <Field
          key={plan.value}
          orientation="horizontal"
          className="relative rounded-(--ok-radius-surface) bg-(--ok-fill-1) p-4 ok-edge-contrast ok-hover [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)] has-data-checked:bg-(--ok-fill-2)"
        >
          <RadioItem value={plan.value} />
          <FieldContent className="gap-0">
            <FieldLabel className="after:absolute after:inset-0">{plan.title}</FieldLabel>
            <FieldDescription>{plan.text}</FieldDescription>
          </FieldContent>
        </Field>
      ))}
    </Radio>
  );
}
