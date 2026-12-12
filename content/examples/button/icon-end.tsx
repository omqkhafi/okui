import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";

export default function ButtonIconEndExample() {
  return (
    <Button variant="outline">
      Continue
      <Icon icon={ChevronRightIcon} data-icon="inline-end" />
    </Button>
  );
}
