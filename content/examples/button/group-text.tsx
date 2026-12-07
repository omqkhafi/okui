import { Add01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup, ButtonGroupText } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupTextExample() {
  return (
    <ButtonGroup aria-label="Quantity">
      <ButtonGroupText>Quantity</ButtonGroupText>
      <Button variant="outline" size="icon" aria-label="Increase">
        <Icon icon={Add01Icon} />
      </Button>
    </ButtonGroup>
  );
}
