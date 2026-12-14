import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

export default function ButtonIconDirectionalExample() {
  return (
    <ButtonGroup aria-label="Pages">
      <Button variant="secondary">
        <Icon icon={ChevronLeftIcon} data-icon="inline-start" />
        Back
      </Button>
      <Button variant="secondary">
        Next
        <Icon icon={ChevronRightIcon} data-icon="inline-end" />
      </Button>
    </ButtonGroup>
  );
}
