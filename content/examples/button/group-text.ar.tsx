import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup, ButtonGroupText } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupTextExample() {
  return (
    <ButtonGroup aria-label="الفرز">
      <ButtonGroupText>فرز حسب</ButtonGroupText>
      <Button variant="outline">
        الأحدث
        <Icon icon={ArrowDown01Icon} data-icon="inline-end" />
      </Button>
    </ButtonGroup>
  );
}
