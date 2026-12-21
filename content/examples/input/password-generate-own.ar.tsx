import {
  PasswordField,
  PasswordFieldGenerate,
  PasswordFieldInput,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordGenerateOwnExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
      >
        <PasswordFieldInput aria-label="كلمة المرور" placeholder="كلمة المرور" />
        <PasswordFieldGenerate length={24} symbols={false} />
        <PasswordFieldToggle />
      </PasswordField>
    </div>
  );
}
