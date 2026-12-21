import {
  PasswordField,
  PasswordFieldInput,
  PasswordFieldRules,
  PasswordFieldStrength,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordStrengthRulesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
        minStrength={3}
        purpose="signup"
      >
        <PasswordFieldInput aria-label="كلمة المرور" placeholder="كلمة المرور" />
        <PasswordFieldToggle />
        <PasswordFieldStrength />
        <PasswordFieldRules rules={["length", "lower", "upper", "number", "symbol"]} />
      </PasswordField>
    </div>
  );
}
