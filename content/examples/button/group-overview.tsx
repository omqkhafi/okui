import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

export default function ButtonGroupOverviewExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <ButtonGroup aria-label="Range">
        <Button variant="outline">Day</Button>
        <Button variant="outline">Week</Button>
        <Button variant="outline">Month</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Navigate">
        <Button variant="outline" size="icon" aria-label="Previous">
          <Icon icon={ChevronLeftIcon} />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next">
          <Icon icon={ChevronRightIcon} />
        </Button>
      </ButtonGroup>
    </div>
  );
}
