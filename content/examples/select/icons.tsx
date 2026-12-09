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

export default function SelectIconsExample() {
  return (
    <Field>
      <FieldLabel>Theme</FieldLabel>
      <Select defaultValue="system">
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
