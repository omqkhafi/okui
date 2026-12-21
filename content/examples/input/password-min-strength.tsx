import {
  PasswordField,
  PasswordFieldInput,
  PasswordFieldStrength,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordMinStrengthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
        minStrength={3}
      >
        <PasswordFieldInput aria-label="Password" placeholder="Password" />
        <PasswordFieldToggle />
        <PasswordFieldStrength />
      </PasswordField>
    </div>
  );
}
