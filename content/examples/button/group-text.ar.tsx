import { Button, ButtonGroup, ButtonGroupText } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";

export default function ButtonGroupTextExample() {
  return (
    <ButtonGroup aria-label="الفرز">
      <ButtonGroupText>فرز حسب</ButtonGroupText>
      <Button variant="secondary">
        الأحدث
        <Icon icon={ChevronDownIcon} data-icon="inline-end" />
      </Button>
    </ButtonGroup>
  );
}
