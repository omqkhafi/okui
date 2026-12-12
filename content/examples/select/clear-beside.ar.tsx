import { Field, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import {
  Select,
  SelectClear,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/okui/select";
import { CloseIcon } from "@/lib/okui/icons/close";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A button cannot sit inside the field's button, so SelectClear goes beside it.
export default function SelectClearBesideExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المسؤول</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        defaultValue="ines"
        placeholder="غير مُسند"
      >
        <div className="flex items-center gap-1">
          <SelectTrigger />
          <SelectClear>
            <Icon icon={CloseIcon} />
          </SelectClear>
        </div>
        <SelectContent>
          <SelectItem value="hollis">سلمان العتيبي</SelectItem>
          <SelectItem value="ines">نورة القحطاني</SelectItem>
          <SelectItem value="kofi">خالد الشمري</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
