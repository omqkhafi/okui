import { Card, CardContent, cardTargetClass } from "@/components/okui/card";
import { Checkbox } from "@/components/okui/checkbox";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/okui/field";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A choice card. The Field names the checkbox, `selected="auto"` reads its `data-checked`, and
// `cardTargetClass` stretches the checkbox over the card. `static` and `active:transform-none!` keep
// the stretched area where it is while the card is pressed. The state is announced once, by the
// checkbox.
export default function CardChoiceCheckboxExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Card interactive selected="auto" size="sm" className="w-full max-w-sm">
      <CardContent>
        <Field name="updates" orientation="horizontal">
          <Checkbox
            onCheckedChange={outcome} // @outcome
            className={`${cardTargetClass} static active:transform-none!`}
          />
          <FieldContent>
            <FieldLabel>Product updates</FieldLabel>
            <FieldDescription>News about new releases.</FieldDescription>
          </FieldContent>
        </Field>
      </CardContent>
    </Card>
  );
}
