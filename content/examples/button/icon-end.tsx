import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonIconEndExample() {
  return (
    <Button variant="outline">
      Continue
      <Icon icon={ArrowRight01Icon} data-icon="inline-end" />
    </Button>
  );
}
