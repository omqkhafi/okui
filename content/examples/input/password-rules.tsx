import {
  PasswordField,
  PasswordFieldInput,
  PasswordFieldRules,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordRulesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
      >
        <PasswordFieldInput aria-label="Password" placeholder="Password" />
        <PasswordFieldToggle />
        <PasswordFieldRules rules={["length", "lower", "upper", "number", "symbol"]} />
      </PasswordField>
    </div>
  );
}
