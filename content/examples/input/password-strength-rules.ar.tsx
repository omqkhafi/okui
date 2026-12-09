import { PasswordInput } from "@/components/okui/password-input";

export default function InputPasswordStrengthRulesExample() {
  return (
    <div className="w-full max-w-xs">
      <PasswordInput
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
