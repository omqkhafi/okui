import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonGroupPaginationExample() {
  return (
    <ButtonGroup aria-label="الصفحات">
      <Button variant="outline" size="icon" aria-label="الصفحة السابقة">
        <Icon icon={ArrowLeft01Icon} />
      </Button>
      <Button variant="outline">1</Button>
      <Button variant="secondary" aria-current="page">
        2
      </Button>
      <Button variant="outline">3</Button>
      <Button variant="outline" size="icon" aria-label="الصفحة التالية">
        <Icon icon={ArrowRight01Icon} />
      </Button>
    </ButtonGroup>
  );
}
