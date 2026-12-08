import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupSeparatorExample() {
  return (
    <ButtonGroup aria-label="المشاركة">
      <Button variant="secondary">مشاركة</Button>
      <ButtonGroupSeparator />
      <Button variant="secondary" size="icon" aria-label="المزيد من خيارات المشاركة">
        <Icon icon={ArrowDown01Icon} />
      </Button>
    </ButtonGroup>
  );
}
