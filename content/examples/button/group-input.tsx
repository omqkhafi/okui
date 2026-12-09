import { Search01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";

export default function ButtonGroupInputExample() {
  return (
    <ButtonGroup aria-label="Search">
      <Input fullWidth type="search" aria-label="Search the docs" placeholder="Search" />
      <Button variant="outline" size="icon" aria-label="Search">
        <Icon icon={Search01Icon} />
      </Button>
    </ButtonGroup>
  );
}
