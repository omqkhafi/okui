import {
  PasswordField,
  PasswordFieldCopy,
  PasswordFieldGenerate,
  PasswordFieldInput,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordGenerateExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
      >
        <PasswordFieldInput aria-label="كلمة المرور" placeholder="كلمة المرور" />
        <PasswordFieldGenerate />
        <PasswordFieldCopy />
        <PasswordFieldToggle />
      </PasswordField>
    </div>
  );
}
