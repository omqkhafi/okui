import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { MinusIcon } from "@/lib/okui/icons/minus";

export default function ButtonGroupVerticalExample() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Zoom">
      <Button variant="secondary" size="icon" aria-label="Zoom in">
        <Icon icon={AddIcon} />
      </Button>
      <Button variant="secondary" size="icon" aria-label="Zoom out">
        <Icon icon={MinusIcon} />
      </Button>
    </ButtonGroup>
  );
}
