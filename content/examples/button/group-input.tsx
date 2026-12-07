import { Search01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupInputExample() {
  return (
    <ButtonGroup aria-label="Search">
      <input
        data-slot="input"
        aria-label="Search the docs"
        placeholder="Search"
        className="h-(--ok-control-md) min-w-0 rounded-(--ok-radius-control) border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <Button variant="outline" size="icon" aria-label="Search">
        <Icon icon={Search01Icon} />
      </Button>
    </ButtonGroup>
  );
}
