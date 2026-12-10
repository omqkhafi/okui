import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupSplitExample() {
  return (
    <ButtonGroup aria-label="الحفظ">
      <Button>حفظ</Button>
      <ButtonGroupSeparator />
      <Button size="icon" aria-label="خيارات حفظ أخرى">
        <Icon icon={ArrowDown01Icon} />
      </Button>
    </ButtonGroup>
  );
}
