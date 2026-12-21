import {
  PasswordField,
  PasswordFieldInput,
  PasswordFieldRules,
  PasswordFieldToggle,
} from "@/components/okui/password-field";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordRulesOwnExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordField
        onValueChange={outcome} // @outcome
        fullWidth
      >
        <PasswordFieldInput aria-label="كلمة المرور" placeholder="كلمة المرور" />
        <PasswordFieldToggle />
        <PasswordFieldRules
          rules={["length", { label: "بلا فراغات", test: (password) => !/\s/.test(password) }]}
        />
      </PasswordField>
    </div>
  );
}
