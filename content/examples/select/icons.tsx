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
      <FieldLabel>Theme</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        defaultValue="system"
      >
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="light" label="Light">
            <SelectItemIcon>
              <Icon icon={Sun01Icon} />
            </SelectItemIcon>
            Light
          </SelectItem>
          <SelectItem value="dark" label="Dark">
            <SelectItemIcon>
              <Icon icon={Moon02Icon} />
            </SelectItemIcon>
            Dark
          </SelectItem>
          <SelectItem value="system" label="System">
            <SelectItemIcon>
              <Icon icon={ComputerIcon} />
            </SelectItemIcon>
            System
          </SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
