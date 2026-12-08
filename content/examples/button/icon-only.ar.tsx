import { Settings02Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonIconOnlyExample() {
  return (
    <Button size="icon" aria-label="الإعدادات">
      <Icon icon={Settings02Icon} />
    </Button>
  );
}
