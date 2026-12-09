import { Copy01Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";

export default function InputGroupButtonExample() {
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput aria-label="الرابط" readOnly defaultValue="https://ui.omqkhafi.dev" />
        <InputGroupAddon align="inline-end">
          <Button variant="ghost" size="icon-xs" aria-label="نسخ الرابط">
            <Icon icon={Copy01Icon} />
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
