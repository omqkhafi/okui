import { Mail01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonIconStartExample() {
  return (
    <Button>
      <Icon icon={Mail01Icon} data-icon="inline-start" />
      Send email
    </Button>
  );
}
