import { Button, ButtonGroup, ButtonGroupSeparator } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";

export default function ButtonGroupSplitExample() {
  return (
    <ButtonGroup aria-label="الحفظ">
      <Button>حفظ</Button>
      <ButtonGroupSeparator />
      <Button size="icon" aria-label="خيارات حفظ أخرى">
        <Icon icon={ChevronDownIcon} />
      </Button>
    </ButtonGroup>
  );
}
