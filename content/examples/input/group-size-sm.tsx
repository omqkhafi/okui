import { Search01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";

export default function InputGroupSizeSmExample() {
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth size="sm">
        <InputGroupInput aria-label="Search" placeholder="Small" />
        <InputGroupAddon>
          <Icon icon={Search01Icon} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
