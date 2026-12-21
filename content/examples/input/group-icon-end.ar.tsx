import { EmailInput } from "@/components/okui/email-input";
import { Icon } from "@/components/okui/icon";
import { InputGroup, InputGroupAddon } from "@/components/okui/input";
import { MailIcon } from "@/lib/okui/icons/mail";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputGroupIconEndExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <InputGroup fullWidth>
        <EmailInput
          onValueChange={outcome} // @outcome
          aria-label="البريد الإلكتروني"
          placeholder="name@example.com"
        />
        <InputGroupAddon align="inline-end">
          <Icon icon={MailIcon} />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
