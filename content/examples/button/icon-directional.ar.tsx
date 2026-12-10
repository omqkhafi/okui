import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonIconDirectionalExample() {
  return (
    <ButtonGroup aria-label="الصفحات">
      <Button variant="outline">
        <Icon icon={ArrowLeft01Icon} data-icon="inline-start" />
        السابق
      </Button>
      <Button variant="outline">
        التالي
        <Icon icon={ArrowRight01Icon} data-icon="inline-end" />
      </Button>
    </ButtonGroup>
  );
}
