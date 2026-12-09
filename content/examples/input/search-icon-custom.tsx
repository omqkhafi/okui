import { FilterIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Input } from "@/components/okui/input";

export default function InputSearchIconCustomExample() {
  return (
    <div className="w-full max-w-xs">
      <Input
        fullWidth
        type="search"
        icon={<Icon icon={FilterIcon} />}
        aria-label="Search"
        placeholder="Search the docs"
      />
    </div>
  );
}
