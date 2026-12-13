import { Icon } from "@/components/okui/icon";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/okui/menu";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import {
  Toolbar,
  ToolbarButton,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "@/components/okui/toolbar";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { CopyIcon } from "@/lib/okui/icons/copy";
import { ShareIcon } from "@/lib/okui/icons/share";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A menu, a select, a field and a link join the same tab stop. Down opens the menu and the select
// while Left and Right keep moving; in the field the arrows move the caret, and leave it only from
// the edge they point to. A trigger passed to `render` gets the Button look; `plain` keeps a
// SelectTrigger as it is.
export default function ToolbarControlsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toolbar aria-label="المستند" overflow="scroll" className="w-full max-w-2xl">
      <Menu
        onAction={(value) => outcome(value, "المشاركة")} // @outcome
      >
        <ToolbarButton render={<MenuTrigger />}>
          <Icon icon={ShareIcon} data-icon="inline-start" />
          مشاركة
          <Icon icon={ChevronDownIcon} data-icon="inline-end" />
        </ToolbarButton>
        <MenuContent>
          <MenuItem value="email">البريد الإلكتروني</MenuItem>
          <MenuItem value="link">نسخ الرابط</MenuItem>
        </MenuContent>
      </Menu>
      <ToolbarButton
        icon
        aria-label="نسخ"
        onClick={() => outcome("copy", "إجراء")} // @outcome
      >
        <Icon icon={CopyIcon} />
      </ToolbarButton>
      <ToolbarSeparator />
      <Select
        size="default"
        defaultValue="100"
        onValueChange={(value) => outcome(value, "التكبير")} // @outcome
      >
        <ToolbarButton plain render={<SelectTrigger className="w-28" aria-label="التكبير" />} />
        <SelectContent>
          <SelectItem value="50">50%</SelectItem>
          <SelectItem value="100">100%</SelectItem>
          <SelectItem value="200">200%</SelectItem>
        </SelectContent>
      </Select>
      <ToolbarSeparator />
      <ToolbarInput
        aria-label="بحث"
        placeholder="بحث"
        onChange={(event) => outcome(event.target.value, "بحث")} // @outcome
        className="w-36"
      />
      <ToolbarLink href="#history" className="ms-auto">
        السجل
      </ToolbarLink>
    </Toolbar>
  );
}
