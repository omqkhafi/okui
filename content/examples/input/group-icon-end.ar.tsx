import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/okui/input";
import { MailIcon } from "@/lib/okui/icons/mail";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupIconEndExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <InputGroupInput
          onValueChange={outcome} // @outcome
          aria-label="البريد الإلكتروني"
          type="email"
          placeholder="name@example.com"
        />
        <InputGroupAddon align="inline-end">
          <Icon icon={MailIcon} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
