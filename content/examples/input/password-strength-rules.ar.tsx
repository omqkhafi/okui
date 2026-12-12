import { PasswordInput } from "@/components/okui/password-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputPasswordStrengthRulesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        strength
        minStrength={3}
        rules={["length", "lower", "upper", "number", "symbol"]}
        purpose="signup"
      />
    </div>
  );
}
