import { Mail01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";

export default function InputGroupIconEndExample() {
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput
          aria-label="البريد الإلكتروني"
          type="email"
          placeholder="name@example.com"
        />
        <InputGroupAddon align="inline-end">
          <Icon icon={Mail01Icon} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
