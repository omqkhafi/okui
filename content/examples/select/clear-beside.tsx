import { Cancel01Icon } from "@hugeicons/core-free-icons";

import { Field, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import {
  Select,
  SelectClear,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A button cannot sit inside the field's button, so SelectClear goes beside it.
export default function SelectClearBesideExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>Assignee</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        defaultValue="ines"
        placeholder="Unassigned"
      >
        <div className="flex items-center gap-1">
          <SelectTrigger />
          <SelectClear>
            <Icon icon={Cancel01Icon} />
          </SelectClear>
        </div>
        <SelectContent>
          <SelectItem value="hollis">Hollis Grant</SelectItem>
          <SelectItem value="ines">Inès Moreau</SelectItem>
          <SelectItem value="kofi">Kofi Mensah</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
