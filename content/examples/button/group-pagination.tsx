import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

export default function ButtonGroupPaginationExample() {
  return (
    <ButtonGroup aria-label="Pagination">
      <Button variant="secondary" size="icon" aria-label="Previous page">
        <Icon icon={ChevronLeftIcon} />
      </Button>
      <Button variant="secondary">1</Button>
      <Button variant="secondary" aria-current="page">
        2
      </Button>
      <Button variant="secondary">3</Button>
      <Button variant="secondary" size="icon" aria-label="Next page">
        <Icon icon={ChevronRightIcon} />
      </Button>
    </ButtonGroup>
  );
}
