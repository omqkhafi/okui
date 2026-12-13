import { Field, FieldLabel } from "@/components/okui/field";
import { Icon } from "@/components/okui/icon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIcon,
  SelectTrigger,
} from "@/components/okui/select";
import { MonitorIcon } from "@/lib/okui/icons/monitor";
import { MoonIcon } from "@/lib/okui/icons/moon";
import { SunIcon } from "@/lib/okui/icons/sun";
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
              <Icon icon={SunIcon} />
            </SelectItemIcon>
            فاتح
          </SelectItem>
          <SelectItem value="dark" label="داكن">
            <SelectItemIcon>
              <Icon icon={MoonIcon} />
            </SelectItemIcon>
            داكن
          </SelectItem>
          <SelectItem value="system" label="النظام">
            <SelectItemIcon>
              <Icon icon={MonitorIcon} />
            </SelectItemIcon>
            النظام
          </SelectItem>
        </SelectContent>
      </Select>
    </Field>
  );
}
