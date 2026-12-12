import { Field, FieldLabel } from "@/components/okui/field";
import {
  Collapsible,
  CollapsibleDescription,
  CollapsiblePanel,
  CollapsibleTitle,
  CollapsibleTrigger,
} from "@/components/okui/collapsible";
import { Textarea } from "@/components/okui/textarea";
import { useOutcome } from "@/docs/outcome"; // @outcome

// keepMounted keeps the closed panel in the page, hidden, so a field keeps what was typed into it.
// Without it the panel unmounts when it closes, and Tab skips its contents.
export default function CollapsibleKeepMountedExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Collapsible
      onOpenChange={(value) => outcome(value, "collapsible")} // @outcome
      variant="outline"
      className="w-full max-w-sm"
    >
      <CollapsibleTrigger>
        <CollapsibleTitle>Add a delivery note</CollapsibleTitle>
        <CollapsibleDescription>Optional, for the courier</CollapsibleDescription>
      </CollapsibleTrigger>
      <CollapsiblePanel keepMounted>
        <Field>
          <FieldLabel>Delivery note</FieldLabel>
          <Textarea
            onValueChange={(value) => outcome(value, "textarea")} // @outcome
            fullWidth
            placeholder="Leave it with the front desk…"
          />
        </Field>
      </CollapsiblePanel>
    </Collapsible>
  );
}
