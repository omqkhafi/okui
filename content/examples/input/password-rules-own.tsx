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
        <PasswordFieldInput aria-label="Password" placeholder="Password" />
        <PasswordFieldToggle />
        <PasswordFieldRules
          rules={["length", { label: "No spaces", test: (password) => !/\s/.test(password) }]}
        />
      </PasswordField>
    </div>
  );
}
