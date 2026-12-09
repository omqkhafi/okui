import { Search01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";

export default function ButtonGroupInputExample() {
  return (
    <ButtonGroup aria-label="بحث">
      <Input fullWidth type="search" aria-label="ابحث في التوثيق" placeholder="بحث" />
      <Button variant="outline" size="icon" aria-label="بحث">
        <Icon icon={Search01Icon} />
      </Button>
    </ButtonGroup>
  );
}
