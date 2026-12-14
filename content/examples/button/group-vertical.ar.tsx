import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { AddIcon } from "@/lib/okui/icons/add";
import { MinusIcon } from "@/lib/okui/icons/minus";

export default function ButtonGroupVerticalExample() {
  return (
    <ButtonGroup orientation="vertical" aria-label="التكبير">
      <Button variant="secondary" size="icon" aria-label="تكبير">
        <Icon icon={AddIcon} />
      </Button>
      <Button variant="secondary" size="icon" aria-label="تصغير">
        <Icon icon={MinusIcon} />
      </Button>
    </ButtonGroup>
  );
}
