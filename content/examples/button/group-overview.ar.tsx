import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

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
          <Icon icon={ArrowLeft01Icon} />
        </Button>
        <Button variant="outline" size="icon" aria-label="التالي">
          <Icon icon={ArrowRight01Icon} />
        </Button>
      </ButtonGroup>
    </div>
  );
}
