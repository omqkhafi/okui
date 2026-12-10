import { ComputerIcon, Moon02Icon, Sun01Icon } from "@hugeicons/core-free-icons";

import { Field, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIcon,
  SelectTrigger,
} from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function SelectIconsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Field>
      <FieldLabel>المظهر</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        defaultValue="system"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="light" label="فاتح">
            <SelectItemIcon>
              <Icon icon={Sun01Icon} />
            </SelectItemIcon>
            فاتح
          </SelectItem>
          <SelectItem value="dark" label="داكن">
            <SelectItemIcon>
              <Icon icon={Moon02Icon} />
            </SelectItemIcon>
            داكن
          </SelectItem>
          <SelectItem value="system" label="النظام">
            <SelectItemIcon>
              <Icon icon={ComputerIcon} />
            </SelectItemIcon>
            النظام
          </SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
