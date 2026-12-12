import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";

export default function ButtonGroupSplitExample() {
  return (
    <ButtonGroup aria-label="Save">
      <Button>Save</Button>
      <ButtonGroupSeparator />
      <Button size="icon" aria-label="More save options">
        <Icon icon={ChevronDownIcon} />
      </Button>
    </ButtonGroup>
  );
}
