import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

export default function ButtonIconDirectionalExample() {
  return (
    <ButtonGroup aria-label="الصفحات">
      <Button variant="outline">
        <Icon icon={ChevronLeftIcon} data-icon="inline-start" />
        السابق
      </Button>
      <Button variant="outline">
        التالي
        <Icon icon={ChevronRightIcon} data-icon="inline-end" />
      </Button>
    </ButtonGroup>
  );
}
