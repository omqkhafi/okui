import { Add01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonSizeIconXlExample() {
  return (
    <Button size="icon-xl" variant="outline" aria-label="إضافة عنصر">
      <Icon icon={Add01Icon} />
    </Button>
  );
}
