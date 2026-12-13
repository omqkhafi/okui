import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

export default function ButtonGroupOverviewExample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <ButtonGroup aria-label="النطاق">
        <Button variant="outline">يوم</Button>
        <Button variant="outline">أسبوع</Button>
        <Button variant="outline">شهر</Button>
      </ButtonGroup>
      <ButtonGroup aria-label="التنقل">
        <Button variant="outline" size="icon" aria-label="السابق">
          <Icon icon={ChevronLeftIcon} />
        </Button>
        <Button variant="outline" size="icon" aria-label="التالي">
          <Icon icon={ChevronRightIcon} />
        </Button>
      </ButtonGroup>
    </div>
  );
}
