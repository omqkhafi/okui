import { Search01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";

export default function InputGroupIconStartExample() {
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput aria-label="Search" type="search" placeholder="Search" />
        <InputGroupAddon>
          <Icon icon={Search01Icon} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
