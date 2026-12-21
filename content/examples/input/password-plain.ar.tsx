import { PasswordField, PasswordFieldInput } from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordPlainExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
      >
        <PasswordFieldInput aria-label="كلمة المرور" placeholder="كلمة المرور" />
      </PasswordField>
    </div>
  );
}
