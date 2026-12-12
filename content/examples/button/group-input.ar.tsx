import { Search01Icon } from "@hugeicons/core-free-icons";

import { Button, ButtonGroup } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function ButtonGroupInputExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ButtonGroup aria-label="بحث">
      <Input
        onValueChange={outcome} // @outcome
        fullWidth
        type="search"
        aria-label="ابحث في التوثيق"
        placeholder="بحث"
      />
      <Button variant="outline" size="icon" aria-label="بحث">
        <Icon icon={Search01Icon} />
      </Button>
    </ButtonGroup>
  );
}
