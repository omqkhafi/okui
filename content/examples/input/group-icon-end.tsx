import { Mail01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupIconEndExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput
          onValueChange={outcome} // @outcome
          aria-label="Email"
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
