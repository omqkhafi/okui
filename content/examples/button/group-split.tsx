import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupSplitExample() {
  return (
    <ButtonGroup aria-label="Save">
      <Button>Save</Button>
      <ButtonGroupSeparator />
      <Button size="icon" aria-label="More save options">
        <Icon icon={ArrowDown01Icon} />
      </Button>
    </ButtonGroup>
  );
}
