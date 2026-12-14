import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

export default function ButtonGroupPaginationExample() {
  return (
    <ButtonGroup aria-label="الصفحات">
      <Button variant="secondary" size="icon" aria-label="الصفحة السابقة">
        <Icon icon={ChevronLeftIcon} />
      </Button>
      <Button variant="secondary">1</Button>
      <Button variant="secondary" aria-current="page">
        2
      </Button>
      <Button variant="secondary">3</Button>
      <Button variant="secondary" size="icon" aria-label="الصفحة التالية">
        <Icon icon={ChevronRightIcon} />
      </Button>
    </ButtonGroup>
  );
}
