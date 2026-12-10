import { Add01Icon, MinusSignIcon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupVerticalExample() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Zoom">
      <Button variant="outline" size="icon" aria-label="Zoom in">
        <Icon icon={Add01Icon} />
      </Button>
      <Button variant="outline" size="icon" aria-label="Zoom out">
        <Icon icon={MinusSignIcon} />
      </Button>
    </ButtonGroup>
  );
}
