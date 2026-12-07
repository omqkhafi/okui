import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupSeparatorExample() {
  return (
    <ButtonGroup aria-label="Share">
      <Button variant="secondary">Share</Button>
      <ButtonGroupSeparator />
      <Button variant="secondary" size="icon" aria-label="More share options">
        <Icon icon={ArrowDown01Icon} />
      </Button>
    </ButtonGroup>
  );
}
