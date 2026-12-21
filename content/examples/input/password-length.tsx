import {
  PasswordField,
  PasswordFieldInput,
  PasswordFieldRules,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordLengthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
      >
        <PasswordFieldInput aria-label="Password" placeholder="Password" />
        <PasswordFieldToggle />
        <PasswordFieldRules rules={["length"]} minLength={12} />
      </PasswordField>
    </div>
  );
}
