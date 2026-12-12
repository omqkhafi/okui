import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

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
          <Icon icon={ArrowLeft01Icon} />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next">
          <Icon icon={ArrowRight01Icon} />
        </Button>
      </ButtonGroup>
    </div>
  );
}
