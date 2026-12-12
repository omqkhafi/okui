import { Search01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupIconStartExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput
          onValueChange={outcome} // @outcome
          aria-label="Search"
          type="search"
          placeholder="Search"
        />
        <InputGroupAddon>
          <Icon icon={Search01Icon} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
