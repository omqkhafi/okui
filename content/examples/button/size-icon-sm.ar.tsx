import { Add01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonSizeIconSmExample() {
  return (
    <Button size="icon-sm" variant="outline" aria-label="إضافة عنصر">
      <Icon icon={Add01Icon} />
    </Button>
  );
}
